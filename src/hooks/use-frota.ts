// Dados reais do Supabase para as telas do cliente (Início, Caminhões, Ficha, Motoristas, Custos).
// Leitura direta das tabelas da empresa do usuário logado — RLS garante o escopo.
// Cálculos sempre pelo sistema: custo por km = soma do livro_custo ÷ km do telemetria_diaria.

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import { formatarNumeroBR } from '@/lib/calculos'

export interface CaminhaoResumo {
  id: string
  apelido: string
  montadora: string
  modelo: string
  ano: number
  capacidadeTanquesLitros: number | null
  observacao: string | null
  status: string
  motoristaCodigo: string | null
  custoKm: number
  kmPorLitro: number
  pendencias: number
}

export interface ResumoPeriodo {
  custoTotal: number
  kmTotal: number
  litrosTotal: number
  custoKm: number
  kmPorLitro: number
  economiaMes: number
  pendenciasCriticas: number
}

export interface LivroCustoLinha {
  id: string
  data: string
  caminhaoId: string | null
  motoristaId: string | null
  caminhaoApelido: string
  motoristaCodigo: string | null
  categoria: string
  origem: string
  fonte: string
  situacao: string
  descricao: string
  valor: number
  litros: number | null
  km: number | null
}

export interface LinhaTempoItem {
  data: string
  descricao: string
  valor: number | null
  origem: string
  fonte: string
}

export interface CaminhaoFicha {
  caminhao: CaminhaoResumo
  resumo: ResumoPeriodo
  custoPorCategoria: Record<string, { valor: number; km: number }>
  situacao: { documentos: string; manutencao: string; pneus: string; multas: string }
  linhaTempo: LinhaTempoItem[]
}

export interface MotoristaResumo {
  id: string
  codigo: string
  nome: string | null
  nota: number | null
}

export interface MotoristaFicha {
  codigo: string
  nome: string | null
  nota: number | null
  caminhaoApelido: string | null
  kmMes: number
  gastosMes: number
  custoKmMes: number
}

// Mês atual no fuso de Brasília (America/Sao_Paulo), como "2025-06".
export const MES_ATUAL = (() => {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
  })
  return fmt.format(new Date())
})()

function inicioMes(mes: string) {
  return `${mes}-01T00:00:00-03:00`
}

function fimMes(mes: string) {
  const [y, m] = mes.split('-').map(Number)
  const proximo = new Date(Date.UTC(y, m, 1))
  return `${proximo.toISOString().slice(0, 10)}T00:00:00-03:00`
}

export function useFrota(mes?: string, caminhaoId?: string, motoristaId?: string) {
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  // Nome só vem do banco (RLS filtra a empresa do logado); nunca um nome fixo.
  const [empresaNome, setEmpresaNome] = useState('')
  const [cavalos, setCavalos] = useState<CaminhaoResumo[]>([])
  const [motoristas, setMotoristas] = useState<MotoristaResumo[]>([])
  const [livro, setLivro] = useState<LivroCustoLinha[]>([])
  const [resumo, setResumo] = useState<ResumoPeriodo>({
    custoTotal: 0,
    kmTotal: 0,
    litrosTotal: 0,
    custoKm: 0,
    kmPorLitro: 0,
    economiaMes: 0,
    pendenciasCriticas: 0,
  })
  const [ficha, setFicha] = useState<CaminhaoFicha | null>(null)
  const [fichaMotorista, setFichaMotorista] = useState<MotoristaFicha | null>(null)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(false)
    try {
      const mesEfetivo = mes ?? MES_ATUAL
      const { data: empresa } = await supabase.from('empresa').select('nome').limit(1)
      if (empresa && empresa[0]) setEmpresaNome(empresa[0].nome)

      const { data: caminhoes, error: errCam } = await supabase
        .from('caminhao')
        .select(
          'id, apelido, montadora, modelo, ano, capacidade_tanques_litros, identificacao, status, motorista_principal_id',
        )
        .eq('tipo', 'cavalo')
        .order('apelido')
      if (errCam) throw errCam
      const cavalosData = caminhoes ?? []

      // Nota: nome do motorista fica na tabela restrita motorista_contato (1:1).
      const { data: motoristasData, error: errMot } = await supabase
        .from('motorista')
        .select('id, codigo')
        .order('codigo')
      if (errMot) throw errMot

      const { data: contatosData, error: errContato } = await supabase
        .from('motorista_contato')
        .select('motorista_id, nome')
      if (errContato) throw errContato

      const { data: telemetria, error: errTel } = await supabase
        .from('telemetria_diaria')
        .select('caminhao_id, motorista_id, data, km, litros')
        .gte('data', inicioMes(mesEfetivo).slice(0, 10))
        .lte('data', fimMes(mesEfetivo).slice(0, 10))
      if (errTel) throw errTel

      const { data: livroData, error: errLivro } = await supabase
        .from('livro_custo')
        .select(
          'id, data, caminhao_id, motorista_id, categoria, origem, fonte, situacao, descricao, valor, litros, km',
        )
        .gte('data', inicioMes(mesEfetivo).slice(0, 10))
        .lte('data', fimMes(mesEfetivo).slice(0, 10))
        .order('data', { ascending: false })
      if (errLivro) throw errLivro

      const mapaCavalo = new Map(cavalosData.map((c) => [c.id, c]))
      const codigosMotorista = new Map((motoristasData ?? []).map((m) => [m.id, m.codigo]))
      const nomesMotorista = new Map((contatosData ?? []).map((c) => [c.motorista_id, c.nome]))

      // Resumo do mês
      let custoTotal = 0
      let kmTotal = 0
      let litrosTotal = 0
      const custoPorCavalo = new Map<string, number>()
      const litrosPorCavalo = new Map<string, number>()
      const kmPorCavalo = new Map<string, number>()
      for (const t of telemetria ?? []) {
        const km = Number(t.km) || 0
        const litros = Number(t.litros) || 0
        kmTotal += km
        litrosTotal += litros
        kmPorCavalo.set(t.caminhao_id, (kmPorCavalo.get(t.caminhao_id) ?? 0) + km)
        litrosPorCavalo.set(t.caminhao_id, (litrosPorCavalo.get(t.caminhao_id) ?? 0) + litros)
      }
      // REGRA DE INTEGRIDADE: só lançamentos CONFERIDOS somam nos totais
      for (const l of livroData ?? []) {
        if (l.situacao !== 'conferido' || !l.caminhao_id) continue
        const valor = Number(l.valor) || 0
        custoTotal += valor
        custoPorCavalo.set(l.caminhao_id, (custoPorCavalo.get(l.caminhao_id) ?? 0) + valor)
      }
      // Economia: o que ficou abaixo do custo de referência por km (R$ 3,20/km de referência)
      const CUSTO_REFERENCIA_KM = 3.2
      const economiaMes = Math.max(0, kmTotal * CUSTO_REFERENCIA_KM - custoTotal)

      const resumoCalculado: ResumoPeriodo = {
        custoTotal,
        kmTotal,
        litrosTotal,
        custoKm: kmTotal > 0 ? custoTotal / kmTotal : 0,
        kmPorLitro: litrosTotal > 0 ? kmTotal / litrosTotal : 0,
        economiaMes,
        pendenciasCriticas: 0, // sem fila de exceções construída ainda
      }
      setResumo(resumoCalculado)

      // Lista de cavalos
      const listaCavalos: CaminhaoResumo[] = cavalosData.map((c) => {
        const km = kmPorCavalo.get(c.id) ?? 0
        const custo = custoPorCavalo.get(c.id) ?? 0
        const litros = litrosPorCavalo.get(c.id) ?? 0
        return {
          id: c.id,
          apelido: c.apelido,
          montadora: c.montadora,
          modelo: c.modelo,
          ano: c.ano,
          capacidadeTanquesLitros: c.capacidade_tanques_litros
            ? Number(c.capacidade_tanques_litros)
            : null,
          observacao: c.identificacao,
          status: c.status,
          motoristaCodigo: c.motorista_principal_id
            ? (codigosMotorista.get(c.motorista_principal_id) ?? null)
            : null,
          custoKm: km > 0 ? custo / km : 0,
          kmPorLitro: litros > 0 ? km / litros : 0,
          pendencias: 0, // sem fila de exceções construída ainda
        }
      })
      setCavalos(listaCavalos)

      // Lista de motoristas (nome vem da tabela restrita, só primeiro + segundo nome)
      const listaMotoristas: MotoristaResumo[] = (motoristasData ?? []).map((m) => ({
        id: m.id,
        codigo: m.codigo,
        nome: nomeCurto(nomesMotorista.get(m.id) ?? null),
        nota: null, // nota de condução chega com a telemetria de fase B
      }))
      setMotoristas(listaMotoristas)

      // Livro de custos
      const listaLivro: LivroCustoLinha[] = (livroData ?? []).map((l) => ({
        id: l.id,
        data: l.data,
        caminhaoId: l.caminhao_id,
        motoristaId: l.motorista_id,
        caminhaoApelido: l.caminhao_id ? (mapaCavalo.get(l.caminhao_id)?.apelido ?? '—') : '—',
        motoristaCodigo: l.motorista_id ? (codigosMotorista.get(l.motorista_id) ?? null) : null,
        categoria: l.categoria,
        origem: l.origem,
        fonte: l.fonte,
        situacao: l.situacao,
        descricao: l.descricao ?? '',
        valor: Number(l.valor) || 0,
        litros: l.litros != null ? Number(l.litros) : null,
        km: l.km != null ? Number(l.km) : null,
      }))
      setLivro(listaLivro)

      // Ficha do caminhão
      if (caminhaoId) {
        const c = listaCavalos.find((x) => x.id === caminhaoId) ?? null
        if (c) {
          const porCategoria: Record<string, { valor: number; km: number }> = {}
          for (const l of listaLivro) {
            if (l.situacao === 'cancelado' || l.caminhaoApelido !== c.apelido) continue
            porCategoria[l.categoria] ??= { valor: 0, km: kmTotal }
            porCategoria[l.categoria].valor += l.valor
          }
          const linhaTempo: LinhaTempoItem[] = (telemetria ?? [])
            .filter((t) => t.caminhao_id === c.id && (Number(t.km) || 0) > 0)
            .map((t) => ({
              data: t.data,
              descricao: `Viagem registrada — ${formatarNumeroBR(Number(t.km) || 0)} km${
                (Number(t.litros) || 0) > 0 ? `, ${formatarNumeroBR(Number(t.litros))} litros` : ''
              }`,
              valor: null,
              origem: 'viagem',
              fonte: 'lido_de_foto_pela_ia',
            }))
            .concat(
              listaLivro
                .filter((l) => l.caminhaoApelido === c.apelido)
                .map((l) => ({
                  data: l.data,
                  descricao: l.descricao || 'Lançamento de custo',
                  valor: l.valor,
                  origem: l.origem,
                  fonte: l.fonte,
                })),
            )
            .sort((a, b) => b.data.localeCompare(a.data))

          setFicha({
            caminhao: c,
            resumo: {
              ...resumoCalculado,
              custoTotal: custoPorCavalo.get(c.id) ?? 0,
              kmTotal: kmPorCavalo.get(c.id) ?? 0,
              litrosTotal: litrosPorCavalo.get(c.id) ?? 0,
            },
            custoPorCategoria: porCategoria,
            situacao: {
              documentos: 'sem_informacao',
              manutencao: 'sem_informacao',
              pneus: 'sem_informacao',
              multas: 'sem_informacao',
            },
            linhaTempo,
          })
        } else {
          setFicha(null)
        }
      }

      // Ficha do motorista
      if (motoristaId) {
        const m = listaMotoristas.find((x) => x.id === motoristaId)
        if (m) {
          const cavaloDoMotorista = listaCavalos.find((c) => c.motoristaCodigo === m.codigo)
          setFichaMotorista({
            codigo: m.codigo,
            nome: m.nome,
            nota: m.nota,
            caminhaoApelido: cavaloDoMotorista?.apelido ?? null,
            kmMes: resumoCalculado.kmTotal, // telemetria por motorista chega na fase B
            gastosMes: resumoCalculado.custoTotal,
            custoKmMes: resumoCalculado.custoKm,
          })
        } else {
          setFichaMotorista(null)
        }
      }
    } catch {
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }, [mes, caminhaoId, motoristaId])

  useEffect(() => {
    carregar()
  }, [carregar])

  return {
    carregando,
    erro,
    empresaNome,
    cavalos,
    motoristas,
    livro,
    resumo,
    ficha,
    fichaMotorista,
    recarregar: carregar,
  }
}

// Primeiro + segundo nome, como está no cadastro restrito.
export function nomeCurto(nomeCompleto: string | null): string | null {
  if (!nomeCompleto) return null
  const partes = nomeCompleto.trim().split(/\s+/)
  if (partes.length <= 2) return nomeCompleto.trim()
  return `${partes[0]} ${partes[1]}`
}
