// Utilitários de cálculo exato para o Agente de Relatórios de Viagens
// Todos os cálculos são feitos pelo sistema (NUNCA por IA), com decimais exatos.

import {
  PeriodoViagens,
  ViagemCarga,
  AbastecimentoDiesel,
  AbastecimentoArla,
  DespesaManutencao,
  Adiantamento,
  DiariaDia,
  Veiculo,
  CalculoAcertoResultado,
  CalculoAnaliticoResultado,
} from '@/types'

/**
 * 7.1 Acerto do período:
 * Crédito de viagem = saldo trazido do período anterior + soma dos adiantamentos
 * Total a abater = total das diárias + soma das despesas (incluindo combustível/ARLA pagos pelo motorista)
 * Resultado = Crédito de viagem − Total a abater
 * - Maior que zero: "Sobra com o motorista"
 * - Menor que zero: "Empresa paga ao motorista" a diferença
 * - Igual a zero: "Contas zeradas"
 */
export function calcularAcertoPeriodo(params: {
  periodo: PeriodoViagens
  adiantamentos: Adiantamento[]
  diarias: DiariaDia[]
  despesas: DespesaManutencao[]
  diesel: AbastecimentoDiesel[]
  arla: AbastecimentoArla[]
}): CalculoAcertoResultado {
  const { periodo, adiantamentos, diarias, despesas, diesel, arla } = params

  const saldo_anterior = periodo.saldo_anterior || 0

  // REGRA DE INTEGRIDADE: só lançamentos CONFERIDOS entram em qualquer total.
  // Pendentes (a_conferir) e cancelados NUNCA somam.
  const soma_adiantamentos = adiantamentos
    .filter((a) => a.situacao === 'conferido')
    .reduce((sum, a) => sum + Number(a.valor || 0), 0)

  const credito_viagem = Number((saldo_anterior + soma_adiantamentos).toFixed(2))

  // Soma das diárias
  const total_diarias = diarias
    .filter((d) => d.tipo === 'diaria')
    .reduce((sum, d) => sum + Number(d.valor || 0), 0)

  // Soma das despesas gerais
  const total_despesas = despesas
    .filter((d) => d.situacao === 'conferido')
    .reduce((sum, d) => sum + Number(d.valor || 0), 0)

  // Combustível diesel pago pelo motorista (exceção que entra como despesa no acerto)
  const combustivel_motorista = diesel
    .filter((d) => d.situacao === 'conferido' && d.pago_por === 'motorista')
    .reduce((sum, d) => sum + Number(d.valor_total || 0), 0)

  // ARLA pago pelo motorista (exceção que entra como despesa no acerto)
  const arla_motorista = arla
    .filter((a) => a.situacao === 'conferido' && a.pago_por === 'motorista')
    .reduce((sum, a) => sum + Number(a.valor_total || 0), 0)

  const total_a_abater = Number(
    (total_diarias + total_despesas + combustivel_motorista + arla_motorista).toFixed(2),
  )

  const resultado = Number((credito_viagem - total_a_abater).toFixed(2))

  let tipo_resultado: 'sobra_motorista' | 'empresa_paga' | 'zerado' = 'zerado'
  let resultado_texto = 'Contas zeradas'

  if (resultado > 0.005) {
    tipo_resultado = 'sobra_motorista'
    resultado_texto = `Sobra com o motorista ${formatarMoeda(resultado)}`
  } else if (resultado < -0.005) {
    tipo_resultado = 'empresa_paga'
    resultado_texto = `Empresa paga ao motorista ${formatarMoeda(Math.abs(resultado))}`
  }

  return {
    saldo_anterior,
    soma_adiantamentos,
    credito_viagem,
    total_diarias,
    total_despesas,
    combustivel_motorista,
    arla_motorista,
    total_a_abater,
    resultado,
    tipo_resultado,
    resultado_texto,
  }
}

/**
 * 7.2 Dados analíticos:
 * Distância percorrida = KM de chegada − KM de saída
 * Média geral = distância percorrida ÷ total de diesel do período (km/L)
 * Rotulada "Média geral" se tanque saiu e voltou cheio, senão "Média geral aproximada"
 */
export function calcularAnaliticoPeriodo(params: {
  periodo: PeriodoViagens
  diesel: AbastecimentoDiesel[]
  veiculoCavalo?: Veiculo
}): CalculoAnaliticoResultado {
  const { periodo, diesel, veiculoCavalo } = params

  const km_saida = periodo.km_saida || 0
  const km_chegada = periodo.km_chegada || km_saida
  const distancia_percorrida = Math.max(0, km_chegada - km_saida)

  // Total de litros de diesel: apenas abastecimentos CONFERIDOS
  // (pendentes de conferência nunca somam no acumulado)
  const total_diesel_litros = diesel
    .filter((d) => d.situacao === 'conferido')
    .reduce((sum, d) => sum + Number(d.litros || 0), 0)

  let media_kml = 0
  if (total_diesel_litros > 0 && distancia_percorrida > 0) {
    media_kml = Number((distancia_percorrida / total_diesel_litros).toFixed(2))
  }

  const tanque_cheio_completo = Boolean(periodo.tanque_cheio_saida && periodo.tanque_cheio_chegada)
  const rotulo_media: 'Média geral' | 'Média geral aproximada' = tanque_cheio_completo
    ? 'Média geral'
    : 'Média geral aproximada'

  let dentro_da_referencia: boolean | undefined = undefined
  let variacao_referencia_percentual: number | undefined = undefined

  if (veiculoCavalo?.media_referencia_kml && media_kml > 0) {
    const ref = veiculoCavalo.media_referencia_kml
    const tol = veiculoCavalo.tolerancia_percentual || 5
    const limite_inferior = ref * (1 - tol / 100)
    dentro_da_referencia = media_kml >= limite_inferior
    variacao_referencia_percentual = Number((((media_kml - ref) / ref) * 100).toFixed(1))
  }

  return {
    distancia_percorrida,
    total_diesel_litros,
    media_kml,
    rotulo_media,
    dentro_da_referencia,
    variacao_referencia_percentual,
  }
}

/**
 * 7.3 Tempo de carga e descarga:
 * Tempo de carga = saída da base − chegada na base
 * Tempo de descarga = término do descarregamento − chegada no destino
 * Comparar com o limite cadastrado do veículo (horas); mostrar se estourou
 */
export interface CalculoTempoViagem {
  tempo_carga_horas?: number
  tempo_carga_texto?: string
  carga_acima_do_limite?: boolean
  tempo_descarga_horas?: number
  tempo_descarga_texto?: string
  descarga_acima_do_limite?: boolean
  carga_em_curso?: boolean
  descarga_em_curso?: boolean
  alerta_ativo: boolean
}

export function calcularTemposViagem(viagem: ViagemCarga, cavalo?: Veiculo): CalculoTempoViagem {
  let tempo_carga_horas: number | undefined
  let tempo_carga_texto: string | undefined
  let carga_acima_do_limite = false
  let carga_em_curso = false

  const limiteCarga = cavalo?.limite_tempo_carga_horas || 4
  const limiteDescarga = cavalo?.limite_tempo_descarga_horas || 4

  // Carga
  if (viagem.chegada_base_carregar) {
    const inicio = new Date(viagem.chegada_base_carregar).getTime()
    if (viagem.saida_base_carregado) {
      const fim = new Date(viagem.saida_base_carregado).getTime()
      const diffMs = Math.max(0, fim - inicio)
      tempo_carga_horas = Number((diffMs / (1000 * 60 * 60)).toFixed(1))
      tempo_carga_texto = formatarDuracaoHoras(tempo_carga_horas)
      carga_acima_do_limite = tempo_carga_horas > limiteCarga
    } else {
      // Em curso agora
      const agora = Date.now()
      const diffMs = Math.max(0, agora - inicio)
      tempo_carga_horas = Number((diffMs / (1000 * 60 * 60)).toFixed(1))
      tempo_carga_texto = `${formatarDuracaoHoras(tempo_carga_horas)} (em curso)`
      carga_acima_do_limite = tempo_carga_horas > limiteCarga
      carga_em_curso = true
    }
  }

  // Descarga
  let tempo_descarga_horas: number | undefined
  let tempo_descarga_texto: string | undefined
  let descarga_acima_do_limite = false
  let descarga_em_curso = false

  if (viagem.chegada_destino_descarregar) {
    const inicio = new Date(viagem.chegada_destino_descarregar).getTime()
    if (viagem.termino_descarregamento) {
      const fim = new Date(viagem.termino_descarregamento).getTime()
      const diffMs = Math.max(0, fim - inicio)
      tempo_descarga_horas = Number((diffMs / (1000 * 60 * 60)).toFixed(1))
      tempo_descarga_texto = formatarDuracaoHoras(tempo_descarga_horas)
      descarga_acima_do_limite = tempo_descarga_horas > limiteDescarga
    } else {
      // Em curso agora
      const agora = Date.now()
      const diffMs = Math.max(0, agora - inicio)
      tempo_descarga_horas = Number((diffMs / (1000 * 60 * 60)).toFixed(1))
      tempo_descarga_texto = `${formatarDuracaoHoras(tempo_descarga_horas)} (em curso)`
      descarga_acima_do_limite = tempo_descarga_horas > limiteDescarga
      descarga_em_curso = true
    }
  }

  const alerta_ativo = carga_acima_do_limite || descarga_acima_do_limite

  return {
    tempo_carga_horas,
    tempo_carga_texto,
    carga_acima_do_limite,
    tempo_descarga_horas,
    tempo_descarga_texto,
    descarga_acima_do_limite,
    carga_em_curso,
    descarga_em_curso,
    alerta_ativo,
  }
}

export function formatarDuracaoHoras(horas: number): string {
  const h = Math.floor(horas)
  const m = Math.round((horas - h) * 60)
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h ${m}min`
}

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor)
}

export function formatarNumeroBR(valor: number, decimais = 2): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimais,
    maximumFractionDigits: decimais,
  }).format(valor)
}

export function formatarKm(km: number): string {
  return (
    new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 0,
    }).format(km) + ' km'
  )
}
