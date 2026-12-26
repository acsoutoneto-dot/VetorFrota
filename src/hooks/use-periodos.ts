// Períodos de Viagens — ligação ao banco (Fase A, tarefa 1 do status de construção).
// Lê e grava direto nas tabelas do Supabase; RLS garante o escopo da empresa do
// usuário logado (cliente) ou libera a equipe VetorFrota para qualquer empresa.
// Toda regra de negócio (um motorista/cavalo/reboque por período aberto, período
// fechado não aceita lançamento, etc.) já está em triggers no banco — aqui só
// chamamos insert/update e mostramos a mensagem que o banco devolver.

import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { usePapel } from '@/hooks/use-papel'
import {
  caminhaoParaApp,
  motoristaParaApp,
  periodoParaApp,
  viagemParaApp,
  dieselParaApp,
  arlaParaApp,
  despesaParaApp,
  adiantamentoParaApp,
  diariaDiaParaApp,
  checklistParaApp,
  movimentacaoPneuParaApp,
} from '@/lib/supabase/mappers'
import { hojeLocal } from '@/lib/datas'
import type {
  PeriodoViagens,
  Motorista,
  Veiculo,
  ViagemCarga,
  AbastecimentoDiesel,
  AbastecimentoArla,
  DespesaManutencao,
  Adiantamento,
  DiariaDia,
  ChecklistRegistro,
  MovimentacaoPneuLancamento,
  CalculoAcertoResultado,
} from '@/types'

export interface EmpresaResumo {
  id: string
  nome: string
}

// Mensagem de erro limpa: o Postgres devolve o texto do RAISE EXCEPTION em
// error.message — é isso que mostramos ao usuário (sem "Error:" nem código).
export function mensagemErroSupabase(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: unknown }).message ?? '').trim()
    if (msg) return msg
  }
  return fallback
}

export async function carregarEmpresaAtiva(empresaIdDoPapel: string | null): Promise<EmpresaResumo | null> {
  if (empresaIdDoPapel) {
    const { data } = await supabase
      .from('empresa')
      .select('id, nome')
      .eq('id', empresaIdDoPapel)
      .maybeSingle()
    return data ?? null
  }
  // Equipe (sem empresa própria no login): usa a primeira empresa real, nunca a
  // DEMONSTRAÇÃO — hoje só existe a Transalcool como laboratório real.
  const { data } = await supabase
    .from('empresa')
    .select('id, nome')
    .not('nome', 'ilike', 'DEMONSTRA%')
    .order('nome')
    .limit(1)
    .maybeSingle()
  return data ?? null
}

/**
 * Lista de períodos da empresa ativa + cadastros necessários para abrir um novo
 * período (motoristas, cavalos, reboques) + ações de abertura e reabertura.
 */
export function usePeriodos() {
  const { empresaId, perfil, ehEquipe, nome, carregando: papelCarregando } = usePapel()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [empresaAtiva, setEmpresaAtiva] = useState<EmpresaResumo | null>(null)
  const [periodos, setPeriodos] = useState<PeriodoViagens[]>([])
  const [motoristas, setMotoristas] = useState<Motorista[]>([])
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(false)
    try {
      const empresa = await carregarEmpresaAtiva(empresaId)
      setEmpresaAtiva(empresa)
      if (!empresa) throw new Error('sem empresa')

      const { data: periodosData, error: errPer } = await supabase
        .from('periodo_viagens')
        .select('*')
        .eq('empresa_id', empresa.id)
        .eq('teste', false)
        .order('criado_em', { ascending: false })
      if (errPer) throw errPer
      setPeriodos((periodosData ?? []).map(periodoParaApp))

      const { data: motoristasData, error: errMot } = await supabase
        .from('motorista')
        .select('id, empresa_id, codigo, apelido, ativo')
        .eq('empresa_id', empresa.id)
        .order('codigo')
      if (errMot) throw errMot
      setMotoristas((motoristasData ?? []).map((m) => motoristaParaApp(m as never)))

      const { data: veiculosData, error: errVei } = await supabase
        .from('caminhao')
        .select(
          'id, empresa_id, placa, apelido, tipo, identificacao, media_referencia_kml, tolerancia_percentual, limite_tempo_carga_horas, limite_tempo_descarga_horas, ativo',
        )
        .eq('empresa_id', empresa.id)
        .order('placa')
      if (errVei) throw errVei
      setVeiculos((veiculosData ?? []).map((v) => caminhaoParaApp(v as never)))
    } catch {
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }, [empresaId])

  useEffect(() => {
    if (!papelCarregando) carregar()
  }, [carregar, papelCarregando])

  const abrirPeriodo = useCallback(
    async (dados: {
      motorista_id: string
      motorista_nome: string
      cavalo_placa: string
      reboque01_placa?: string
      reboque02_placa?: string
      km_saida: number
      tanque_cheio_saida: boolean
      saldo_anterior?: number
      data_inicial?: string
    }): Promise<{ ok: boolean; periodoId?: string; erro?: string }> => {
      if (!empresaAtiva) {
        return { ok: false, erro: 'Não foi possível identificar a empresa do período.' }
      }
      const { data, error } = await supabase
        .from('periodo_viagens')
        .insert({
          empresa_id: empresaAtiva.id,
          motorista_id: dados.motorista_id,
          motorista_nome: dados.motorista_nome,
          cavalo_placa: dados.cavalo_placa,
          reboque01_placa: dados.reboque01_placa || null,
          reboque02_placa: dados.reboque02_placa || null,
          km_saida: dados.km_saida,
          tanque_cheio_saida: dados.tanque_cheio_saida,
          saldo_anterior: dados.saldo_anterior || 0,
          ...(dados.data_inicial && dados.data_inicial !== hojeLocal()
            ? { data_hora_inicial: new Date(`${dados.data_inicial}T08:00:00`).toISOString() }
            : {}),
          status: 'aberto',
        })
        .select('id')
        .single()
      if (error) {
        return { ok: false, erro: mensagemErroSupabase(error, 'Não foi possível abrir o período.') }
      }
      await carregar()
      return { ok: true, periodoId: data.id }
    },
    [empresaAtiva, carregar],
  )

  // Apenas gestor (do cliente) ou a equipe VetorFrota reabre um período fechado.
  const podeReabrir = perfil === 'gestor' || ehEquipe

  const reabrirPeriodo = useCallback(
    async (periodoId: string, motivo: string): Promise<{ ok: boolean; erro?: string }> => {
      if (!podeReabrir) {
        return { ok: false, erro: 'Apenas o Gestor ou a equipe VetorFrota pode reabrir um período.' }
      }
      if (!motivo || motivo.trim().length < 5) {
        return { ok: false, erro: 'Informe o motivo detalhado para a reabertura do período.' }
      }
      const periodoAtual = periodos.find((p) => p.id === periodoId)

      const { error } = await supabase
        .from('periodo_viagens')
        .update({ status: 'aberto' })
        .eq('id', periodoId)
      if (error) {
        return { ok: false, erro: mensagemErroSupabase(error, 'Erro ao reabrir período.') }
      }

      await supabase.from('auditoria').insert({
        empresa_id: periodoAtual?.empresa_id ?? empresaAtiva?.id ?? '',
        usuario_nome: nome ?? 'Usuário',
        tabela: 'periodo_viagens',
        registro_id: periodoId,
        campo: 'status',
        valor_antes: 'fechado',
        valor_depois: `aberto (Motivo: ${motivo.trim()})`,
      })

      await carregar()
      return { ok: true }
    },
    [podeReabrir, periodos, nome, empresaAtiva, carregar],
  )

  return {
    carregando: carregando || papelCarregando,
    erro,
    empresaAtiva,
    periodos,
    motoristas,
    veiculos,
    usuarioNome: nome ?? '—',
    podeReabrir,
    abrirPeriodo,
    reabrirPeriodo,
    recarregar: carregar,
  }
}

type LinhaAcerto = {
  saldo_anterior: number
  total_adiantamentos: number
  credito: number
  total_diarias: number
  total_despesas: number
  total_combustivel_pago_motorista: number
  total_abater: number
  resultado: number
  texto: string
}

function acertoParaApp(l: LinhaAcerto | undefined): CalculoAcertoResultado | null {
  if (!l) return null
  const resultado = Number(l.resultado)
  return {
    saldo_anterior: Number(l.saldo_anterior),
    soma_adiantamentos: Number(l.total_adiantamentos),
    credito_viagem: Number(l.credito),
    total_diarias: Number(l.total_diarias),
    total_despesas: Number(l.total_despesas),
    combustivel_motorista: Number(l.total_combustivel_pago_motorista), // diesel + ARLA
    arla_motorista: 0,
    total_a_abater: Number(l.total_abater),
    resultado,
    tipo_resultado: resultado > 0 ? 'sobra_motorista' : resultado < 0 ? 'empresa_paga' : 'zerado',
    resultado_texto: l.texto,
  }
}

export interface PeriodoDetalheResultado {
  carregando: boolean
  erro: boolean
  periodo: PeriodoViagens | null
  cavalo: Veiculo | undefined
  viagens: ViagemCarga[]
  diesel: AbastecimentoDiesel[]
  arla: AbastecimentoArla[]
  despesas: DespesaManutencao[]
  adiantamentos: Adiantamento[]
  diarias: DiariaDia[]
  checklists: ChecklistRegistro[]
  movimentacoesPneu: MovimentacaoPneuLancamento[]
  /** Calculado pelo banco (acerto_periodo) — só lançamentos conferidos. */
  acerto: CalculoAcertoResultado | null
  podeReabrir: boolean
  fecharPeriodo: (dados: {
    km_chegada: number
    tanque_cheio_chegada: boolean
    ressalvas?: string
    data_final?: string
  }) => Promise<{ ok: boolean; erro?: string }>
  reabrirPeriodo: (motivo: string) => Promise<{ ok: boolean; erro?: string }>
  recarregar: () => Promise<void>
}

/** Todos os dados de UM período, para as telas de Detalhe e Relatório/PDF. */
export function usePeriodoDetalhe(periodoId: string | undefined): PeriodoDetalheResultado {
  const { perfil, ehEquipe, nome } = usePapel()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [periodo, setPeriodo] = useState<PeriodoViagens | null>(null)
  const [cavalo, setCavalo] = useState<Veiculo | undefined>(undefined)
  const [viagens, setViagens] = useState<ViagemCarga[]>([])
  const [diesel, setDiesel] = useState<AbastecimentoDiesel[]>([])
  const [arla, setArla] = useState<AbastecimentoArla[]>([])
  const [despesas, setDespesas] = useState<DespesaManutencao[]>([])
  const [adiantamentos, setAdiantamentos] = useState<Adiantamento[]>([])
  const [diarias, setDiarias] = useState<DiariaDia[]>([])
  const [checklists, setChecklists] = useState<ChecklistRegistro[]>([])
  const [movimentacoesPneu, setMovimentacoesPneu] = useState<MovimentacaoPneuLancamento[]>([])
  const [acerto, setAcerto] = useState<CalculoAcertoResultado | null>(null)

  const carregar = useCallback(async () => {
    if (!periodoId) {
      setCarregando(false)
      return
    }
    setCarregando(true)
    setErro(false)
    try {
      const { data: periodoRow, error: errPer } = await supabase
        .from('periodo_viagens')
        .select('*')
        .eq('id', periodoId)
        .maybeSingle()
      if (errPer) throw errPer
      const periodoApp = periodoRow ? periodoParaApp(periodoRow) : null
      setPeriodo(periodoApp)

      if (periodoApp) {
        const { data: cavaloRow } = await supabase
          .from('caminhao')
          .select(
            'id, empresa_id, placa, apelido, tipo, identificacao, media_referencia_kml, tolerancia_percentual, limite_tempo_carga_horas, limite_tempo_descarga_horas, ativo',
          )
          .eq('empresa_id', periodoApp.empresa_id)
          .eq('placa', periodoApp.cavalo_placa)
          .maybeSingle()
        setCavalo(cavaloRow ? caminhaoParaApp(cavaloRow as never) : undefined)
      }

      const [
        { data: viagensData, error: errViagens },
        { data: dieselData, error: errDiesel },
        { data: arlaData, error: errArla },
        { data: despesasData, error: errDespesas },
        { data: adiantamentosData, error: errAdiantamentos },
        { data: diariasData, error: errDiarias },
        { data: checklistsData, error: errChecklists },
        { data: pneusData, error: errPneus },
        { data: acertoData, error: errAcerto },
      ] = await Promise.all([
        supabase.from('viagem_carga').select('*').eq('periodo_id', periodoId).order('data'),
        supabase.from('abastecimento_diesel').select('*').eq('periodo_id', periodoId).order('data'),
        supabase.from('abastecimento_arla').select('*').eq('periodo_id', periodoId).order('data'),
        supabase.from('despesa_viagem').select('*').eq('periodo_id', periodoId).order('data'),
        supabase.from('adiantamento').select('*').eq('periodo_id', periodoId).order('data'),
        supabase.from('diaria_dia').select('*').eq('periodo_id', periodoId).order('data'),
        supabase
          .from('checklist_registro')
          .select('*')
          .eq('periodo_id', periodoId)
          .order('data_hora'),
        supabase
          .from('movimentacao_pneu')
          .select('*')
          .eq('periodo_id', periodoId)
          .order('data'),
        supabase.rpc('acerto_periodo', { p_periodo: periodoId }),
      ])
      const erros = [
        errViagens,
        errDiesel,
        errArla,
        errDespesas,
        errAdiantamentos,
        errDiarias,
        errChecklists,
        errPneus,
        errAcerto,
      ].filter(Boolean)
      if (erros.length) throw erros[0]

      setViagens((viagensData ?? []).map(viagemParaApp))
      setDiesel((dieselData ?? []).map(dieselParaApp))
      setArla((arlaData ?? []).map(arlaParaApp))
      setDespesas((despesasData ?? []).map(despesaParaApp))
      setAdiantamentos((adiantamentosData ?? []).map(adiantamentoParaApp))
      setDiarias((diariasData ?? []).map(diariaDiaParaApp))
      setChecklists((checklistsData ?? []).map(checklistParaApp))
      setMovimentacoesPneu((pneusData ?? []).map(movimentacaoPneuParaApp))
      setAcerto(acertoParaApp(acertoData?.[0]))
    } catch {
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }, [periodoId])

  useEffect(() => {
    carregar()
  }, [carregar])

  const podeReabrir = perfil === 'gestor' || ehEquipe

  const fecharPeriodo = useCallback(
    async (dados: {
      km_chegada: number
      tanque_cheio_chegada: boolean
      ressalvas?: string
      data_final?: string
    }): Promise<{ ok: boolean; erro?: string }> => {
      if (!periodoId) return { ok: false, erro: 'Período não encontrado.' }
      const observacoes = dados.ressalvas
        ? [periodo?.observacoes_cavalo, `Ressalvas no fechamento: ${dados.ressalvas.trim()}`]
            .filter(Boolean)
            .join(' | ')
        : periodo?.observacoes_cavalo

      const { error } = await supabase
        .from('periodo_viagens')
        .update({
          km_chegada: dados.km_chegada,
          tanque_cheio_chegada: dados.tanque_cheio_chegada,
          data_hora_final:
            dados.data_final && dados.data_final !== hojeLocal()
              ? new Date(`${dados.data_final}T18:00:00`).toISOString()
              : new Date().toISOString(),
          status: 'fechado',
          observacoes_cavalo: observacoes ?? null,
        })
        .eq('id', periodoId)
      if (error) {
        return { ok: false, erro: mensagemErroSupabase(error, 'Não foi possível fechar o período.') }
      }
      await carregar()
      return { ok: true }
    },
    [periodoId, periodo, carregar],
  )

  const reabrirPeriodo = useCallback(
    async (motivo: string): Promise<{ ok: boolean; erro?: string }> => {
      if (!periodoId) return { ok: false, erro: 'Período não encontrado.' }
      if (!podeReabrir) {
        return { ok: false, erro: 'Apenas o Gestor ou a equipe VetorFrota pode reabrir um período.' }
      }
      if (!motivo || motivo.trim().length < 5) {
        return { ok: false, erro: 'Informe o motivo detalhado para a reabertura do período.' }
      }
      const { error } = await supabase
        .from('periodo_viagens')
        .update({ status: 'aberto' })
        .eq('id', periodoId)
      if (error) {
        return { ok: false, erro: mensagemErroSupabase(error, 'Erro ao reabrir período.') }
      }
      await supabase.from('auditoria').insert({
        empresa_id: periodo?.empresa_id ?? '',
        usuario_nome: nome ?? 'Usuário',
        tabela: 'periodo_viagens',
        registro_id: periodoId,
        campo: 'status',
        valor_antes: 'fechado',
        valor_depois: `aberto (Motivo: ${motivo.trim()})`,
      })
      await carregar()
      return { ok: true }
    },
    [periodoId, podeReabrir, periodo, nome, carregar],
  )

  return {
    carregando,
    erro,
    periodo,
    cavalo,
    viagens,
    diesel,
    arla,
    despesas,
    adiantamentos,
    diarias,
    checklists,
    movimentacoesPneu,
    acerto,
    podeReabrir,
    fecharPeriodo,
    reabrirPeriodo,
    recarregar: carregar,
  }
}

// Resumo pronto para os cartões de cada status, usado por Periodos.tsx.
export function contarPorStatus(periodos: PeriodoViagens[]) {
  return {
    todos: periodos.length,
    aberto: periodos.filter((p) => p.status === 'aberto').length,
    em_conferencia: periodos.filter((p) => p.status === 'em_conferencia').length,
    fechado: periodos.filter((p) => p.status === 'fechado').length,
  }
}

export function useEmpresasDisponiveis(): EmpresaResumo[] {
  const [empresas, setEmpresas] = useState<EmpresaResumo[]>([])
  useEffect(() => {
    let ativo = true
    supabase
      .from('empresa')
      .select('id, nome')
      .order('nome')
      .then(({ data }) => {
        if (ativo) setEmpresas(data ?? [])
      })
    return () => {
      ativo = false
    }
  }, [])
  return useMemo(() => empresas, [empresas])
}
