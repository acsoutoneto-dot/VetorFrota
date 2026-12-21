// Tarefa 2 (roadmap): lançamento manual de diesel, ARLA, despesa, adiantamento,
// diária e viagem (NF) dentro de um período aberto. O gestor/conferente digita,
// o banco valida (período existe, é da mesma empresa, não está fechado) e marca
// situacao='a_conferir' — quem confirma depois é a tela de Conferência.

import { supabase } from '@/lib/supabase/client'
import { mensagemErroSupabase } from '@/hooks/use-periodos'
import { origemAppParaFonte } from '@/lib/supabase/mappers'

interface ContextoLancamento {
  periodoId: string
  empresaId: string
  cavaloPlaca?: string
  nomeUsuario: string
}

type Resultado = { ok: boolean; erro?: string }
type Tabela =
  | 'abastecimento_diesel'
  | 'abastecimento_arla'
  | 'despesa_viagem'
  | 'adiantamento'
  | 'diaria_dia'
  | 'viagem_carga'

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
  }) {
    return inserir(
      'despesa_viagem',
      { ...base, cavalo_placa: ctx.cavaloPlaca, ...dados },
      'Não foi possível lançar a despesa.',
    )
  }

  function criarAdiantamento(dados: { data: string; tipo: string; valor: number }) {
    return inserir('adiantamento', { ...base, ...dados }, 'Não foi possível lançar o adiantamento.')
  }

  function criarDiaria(dados: {
    data: string
    tipo: string
    valor: number
    observacao?: string
  }) {
    return inserir(
      'diaria_dia',
      { empresa_id: ctx.empresaId, periodo_id: ctx.periodoId, ...dados },
      'Não foi possível lançar a diária.',
    )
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
  }) {
    return inserir(
      'viagem_carga',
      { ...base, empresa_id: ctx.empresaId, periodo_id: ctx.periodoId, ...dados },
      'Não foi possível lançar a viagem.',
    )
  }

  return { criarDiesel, criarArla, criarDespesa, criarAdiantamento, criarDiaria, criarViagem }
}
