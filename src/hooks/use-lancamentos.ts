// Tarefa 2 (roadmap): lançamento manual de diesel, ARLA, despesa, adiantamento,
// diária e viagem (NF) dentro de um período aberto. O gestor/conferente digita,
// o banco valida (período existe, é da mesma empresa, não está fechado) e marca
// situacao='a_conferir' — quem confirma depois é a tela de Conferência.

import { supabase } from '@/lib/supabase/client'
import { mensagemErroSupabase } from '@/hooks/use-periodos'
import { origemAppParaFonte } from '@/lib/supabase/mappers'
import { diasEntre } from '@/lib/datas'
import type { Database } from '@/lib/supabase/types'

interface ContextoLancamento {
  periodoId: string
  empresaId: string
  cavaloPlaca?: string
  nomeUsuario: string
  motoristaNome?: string
}

type Resultado = { ok: boolean; erro?: string }
type Tabela =
  | 'abastecimento_diesel'
  | 'abastecimento_arla'
  | 'despesa_viagem'
  | 'adiantamento'
  | 'viagem_carga'
  | 'checklist_registro'
  | 'movimentacao_pneu'

export function useLancamentos(ctx: ContextoLancamento, aoCriar: () => void | Promise<void>) {
  const base = {
    periodo_id: ctx.periodoId,
    empresa_id: ctx.empresaId,
    criado_por: ctx.nomeUsuario,
    origem: origemAppParaFonte('lancado_gestor'),
    situacao: 'a_conferir' as const,
  }

  async function inserir(
    tabela: Tabela,
    payload: Record<string, unknown>,
    mensagemErroPadrao: string,
  ): Promise<Resultado> {
    const { error } = await supabase.from(tabela as 'abastecimento_diesel').insert(payload as never)
    if (error) return { ok: false, erro: mensagemErroSupabase(error, mensagemErroPadrao) }
    await aoCriar()
    return { ok: true }
  }

  function criarDiesel(dados: {
    data: string
    posto_nome: string
    km: number
    litros: number
    preco_litro: number
    valor_total: number
    tanque_cheio: boolean
    pago_por: 'empresa' | 'motorista'
    foto_comprovante?: string
  }) {
    return inserir(
      'abastecimento_diesel',
      { ...base, cavalo_placa: ctx.cavaloPlaca, ...dados },
      'Não foi possível lançar o abastecimento de diesel.',
    )
  }

  function criarArla(dados: {
    data: string
    posto_nome: string
    km: number
    litros: number
    preco_litro: number
    valor_total: number
    pago_por: 'empresa' | 'motorista'
    foto_comprovante?: string
  }) {
    return inserir(
      'abastecimento_arla',
      { ...base, cavalo_placa: ctx.cavaloPlaca, ...dados },
      'Não foi possível lançar o abastecimento de ARLA.',
    )
  }

  function criarDespesa(dados: {
    data: string
    categoria: string
    descricao: string
    valor: number
    foto_comprovante?: string
  }) {
    return inserir(
      'despesa_viagem',
      { ...base, cavalo_placa: ctx.cavaloPlaca, ...dados },
      'Não foi possível lançar a despesa.',
    )
  }

  function criarAdiantamento(dados: {
    data: string
    tipo: string
    valor: number
    foto_comprovante?: string
  }) {
    return inserir('adiantamento', { ...base, ...dados }, 'Não foi possível lançar o adiantamento.')
  }

  // Uma linha por dia: no papel é "7 dias × R$ 100"; aqui o intervalo vira 7 diárias.
  async function criarDiarias(dados: {
    data: string
    ate?: string
    tipo: string
    valor: number
    observacao?: string
  }): Promise<Resultado> {
    const { ate, data, ...resto } = dados
    if (ate && ate < data) return { ok: false, erro: 'A data final é antes da inicial.' }
    const linhas = diasEntre(data, ate || data).map((dia) => ({
      empresa_id: ctx.empresaId,
      periodo_id: ctx.periodoId,
      data: dia,
      ...resto,
    }))
    const { error } = await supabase.from('diaria_dia').insert(linhas)
    if (error) {
      const repetida = (error as { code?: string }).code === '23505'
      return {
        ok: false,
        erro: repetida
          ? 'Já existe diária lançada em um desses dias.'
          : mensagemErroSupabase(error, 'Não foi possível lançar as diárias.'),
      }
    }
    await aoCriar()
    return { ok: true }
  }

  function criarViagem(dados: {
    data: string
    numero_nf: string
    empresa_remetente: string
    empresa_destinataria: string
    produto: string
    quantidade: number
    unidade: string
    valor_unitario: number
    valor_total_produto: number
    chegada_base_carregar?: string
    saida_base_carregado?: string
    chegada_destino_descarregar?: string
    termino_descarregamento?: string
    chave_acesso_nfe?: string
    foto_comprovante?: string
  }) {
    return inserir(
      'viagem_carga',
      { ...base, empresa_id: ctx.empresaId, periodo_id: ctx.periodoId, ...dados },
      'Não foi possível lançar a viagem.',
    )
  }

  async function criarChecklist(dados: {
    tipo: 'entrada' | 'saida'
    // Mesmo formato que a tela de exibição espera (ItemChecklistPreenchido[] em src/types):
    // { item_config_id, nome, status: 'conforme'|'ausente'|'desconforme', observacao?, tipo_veiculo }
    itens: {
      item_config_id: string
      nome: string
      status: string
      observacao?: string
      tipo_veiculo: string
    }[]
  }) {
    // Comparação automática: ao preencher o checklist de ENTRADA, busca o checklist de
    // SAÍDA mais recente do mesmo período + mesmo veículo e marca como divergência todo
    // item que mudou de status entre os dois — é exatamente o que o conferente faria à
    // mão olhando os dois lado a lado.
    let divergenciasDetectadas: unknown[] | null = null
    if (dados.tipo === 'entrada') {
      const { data: saidaAnterior, error: errBusca } = await supabase
        .from('checklist_registro')
        .select('itens, motorista_nome')
        .eq('periodo_id', ctx.periodoId)
        .eq('veiculo_placa', ctx.cavaloPlaca ?? '')
        .eq('tipo', 'saida')
        .order('criado_em', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (!errBusca && saidaAnterior) {
        const itensSaida = (saidaAnterior.itens as typeof dados.itens | null) ?? []
        const divergencias: unknown[] = []
        for (const itemEntrada of dados.itens) {
          const itemSaida = itensSaida.find((i) => i.item_config_id === itemEntrada.item_config_id)
          if (itemSaida && itemSaida.status !== itemEntrada.status) {
            divergencias.push({
              item_nome: itemEntrada.nome,
              status_saida: itemSaida.status,
              status_entrada: itemEntrada.status,
              observacao_saida: itemSaida.observacao,
              observacao_entrada: itemEntrada.observacao,
              motorista_saida: saidaAnterior.motorista_nome ?? '',
              motorista_entrada: ctx.motoristaNome ?? '',
            })
          }
        }
        divergenciasDetectadas = divergencias.length > 0 ? divergencias : null
      }
    }

    return inserir(
      'checklist_registro',
      {
        empresa_id: ctx.empresaId,
        periodo_id: ctx.periodoId,
        veiculo_placa: ctx.cavaloPlaca ?? '',
        motorista_nome: ctx.motoristaNome ?? null,
        tipo: dados.tipo,
        itens: dados.itens,
        divergencias_detectadas: divergenciasDetectadas,
      },
      'Não foi possível salvar o checklist.',
    )
  }

  function criarMovimentacaoPneu(dados: {
    data: string
    numero_fogo: string
    motivo: Database['public']['Enums']['tipo_mov_pneu']
    posicao_anterior?: string
    posicao_atual?: string
    placa_anterior?: string
    placa_atual?: string
    km_no_momento?: number
    observacao?: string
    foto_pneu_entra?: string
  }) {
    return inserir(
      'movimentacao_pneu',
      { ...base, ...dados },
      'Não foi possível lançar a movimentação do pneu.',
    )
  }

  return {
    criarDiesel,
    criarArla,
    criarDespesa,
    criarAdiantamento,
    criarDiarias,
    criarViagem,
    criarChecklist,
    criarMovimentacaoPneu,
  }
}

// Itens padrão do checklist de saída/entrada — lista fixa por simplicidade (fase 1).
export const ITENS_CHECKLIST: { id: string; label: string }[] = [
  { id: 'nivel_oleo', label: 'Nível de óleo do motor' },
  { id: 'agua_radiador', label: 'Água do radiador' },
  { id: 'pneus_calibragem', label: 'Calibragem dos pneus' },
  { id: 'freios', label: 'Freios' },
  { id: 'luzes', label: 'Luzes (faróis, setas, freio)' },
  { id: 'extintor', label: 'Extintor de incêndio' },
  { id: 'triangulo_macaco', label: 'Triângulo e macaco' },
  { id: 'documentacao', label: 'Documentação do veículo (CRLV)' },
]
