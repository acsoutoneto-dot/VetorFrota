// Fila de Conferência Humana — ligação ao banco (Fase A, tarefa 1).
// Junta os lançamentos com situacao = 'a_conferir' de diesel, ARLA, despesa,
// viagem e movimentação de pneu (de todos os períodos que o usuário pode ver —
// RLS decide o escopo). Confirmar grava conferido_por/conferido_em na própria
// linha; o trigger do banco (vf_lancamento_para_livro) é quem grava o livro_custo.
// Não há coluna para guardar o "diff" da correção no banco ainda — o motivo fica
// só no toast de confirmação, por enquanto.

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { usePapel } from '@/hooks/use-papel'
import { fonteParaOrigemApp } from '@/lib/supabase/mappers'
import { mensagemErroSupabase } from '@/hooks/use-periodos'
import type { OrigemDado } from '@/types'

export type TipoLancamentoFila = 'diesel' | 'arla' | 'despesa' | 'adiantamento' | 'viagem' | 'pneu'

export interface ItemFilaConferencia {
  id: string
  tipo: TipoLancamentoFila
  periodo_id: string
  prestacao_numero: number | null
  data: string
  titulo: string
  subtitulo: string
  valor?: number
  foto_comprovante?: string
  origem: OrigemDado
  criado_por: string
  criado_em: string
}

const TABELA: Record<TipoLancamentoFila, string> = {
  diesel: 'abastecimento_diesel',
  arla: 'abastecimento_arla',
  despesa: 'despesa_viagem',
  adiantamento: 'adiantamento',
  viagem: 'viagem_carga',
  pneu: 'movimentacao_pneu',
}

type LinhaBruta = Record<string, unknown> & {
  id: string
  periodo_id: string | null
  data: string
  origem: string
  criado_por: string | null
  criado_em: string
  periodo_viagens?: { prestacao_numero: number | null } | null
}

function paraItem(tipo: TipoLancamentoFila, l: LinhaBruta): ItemFilaConferencia {
  const base = {
    id: l.id,
    tipo,
    periodo_id: l.periodo_id ?? '',
    prestacao_numero: l.periodo_viagens?.prestacao_numero ?? null,
    data: l.data,
    origem: fonteParaOrigemApp(l.origem as never),
    criado_por: l.criado_por ?? '—',
    criado_em: l.criado_em,
  }
  if (tipo === 'diesel') {
    return {
      ...base,
      titulo: `Abastecimento Diesel: ${String(l.posto_nome ?? '—')}`,
      subtitulo: `${Number(l.litros ?? 0).toFixed(2)} L a R$ ${Number(l.preco_litro ?? 0).toFixed(2)}/L · KM: ${l.km ?? '—'}`,
      valor: Number(l.valor_total) || 0,
      foto_comprovante: (l.foto_comprovante as string) ?? undefined,
    }
  }
  if (tipo === 'arla') {
    return {
      ...base,
      titulo: `ARLA 32: ${String(l.posto_nome ?? '—')}`,
      subtitulo: `${Number(l.litros ?? 0).toFixed(2)} L`,
      valor: Number(l.valor_total) || 0,
      foto_comprovante: (l.foto_comprovante as string) ?? undefined,
    }
  }
  if (tipo === 'despesa') {
    return {
      ...base,
      titulo: `Despesa: ${String(l.categoria ?? '—')}`,
      subtitulo: String(l.descricao ?? ''),
      valor: Number(l.valor) || 0,
      foto_comprovante: (l.foto_comprovante as string) ?? undefined,
    }
  }
  if (tipo === 'adiantamento') {
    return {
      ...base,
      titulo: 'Adiantamento ao motorista',
      subtitulo: String(l.tipo ?? ''),
      valor: Number(l.valor) || 0,
      foto_comprovante: (l.foto_comprovante as string) ?? undefined,
    }
  }
  if (tipo === 'viagem') {
    return {
      ...base,
      titulo: `Viagem: NF ${String(l.numero_nf ?? '—')} - ${String(l.produto ?? '')}`,
      subtitulo: `${String(l.empresa_remetente ?? '—')} → ${String(l.empresa_destinataria ?? '—')}`,
      valor: Number(l.valor_total_produto) || 0,
      foto_comprovante: (l.foto_comprovante as string) ?? undefined,
    }
  }
  // pneu
  return {
    ...base,
    titulo: `Pneu ${String(l.numero_fogo ?? '—')}: ${String(l.motivo ?? '')}`,
    subtitulo: `${String(l.posicao_anterior ?? '—')} → ${String(l.posicao_atual ?? '—')} (${String(l.placa_atual ?? '—')})`,
    foto_comprovante: (l.foto_pneu_sai as string) ?? (l.foto_pneu_entra as string) ?? undefined,
  }
}

export function useFilaConferencia() {
  const { nome } = usePapel()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [itens, setItens] = useState<ItemFilaConferencia[]>([])

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(false)
    try {
      const tipos: TipoLancamentoFila[] = [
        'diesel',
        'arla',
        'despesa',
        'adiantamento',
        'viagem',
        'pneu',
      ]
      const resultados = await Promise.all(
        tipos.map((tipo) =>
          supabase
            .from(TABELA[tipo] as 'abastecimento_diesel')
            .select('*, periodo_viagens(prestacao_numero)')
            .eq('situacao', 'a_conferir'),
        ),
      )
      const erroEncontrado = resultados.find((r) => r.error)
      if (erroEncontrado?.error) throw erroEncontrado.error

      const lista: ItemFilaConferencia[] = []
      tipos.forEach((tipo, i) => {
        const linhas = (resultados[i].data ?? []) as unknown as LinhaBruta[]
        linhas.forEach((l) => lista.push(paraItem(tipo, l)))
      })
      lista.sort((a, b) => new Date(a.criado_em).getTime() - new Date(b.criado_em).getTime())
      setItens(lista)
    } catch {
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const confirmar = useCallback(
    async (
      tipo: TipoLancamentoFila,
      id: string,
      valoresNovos?: Record<string, unknown>,
    ): Promise<{ ok: boolean; erro?: string }> => {
      const agora = new Date().toISOString()
      const atualizacao: Record<string, unknown> = {
        situacao: 'conferido',
        conferido_por: nome ?? 'Conferente',
        conferido_em: agora,
        ...(valoresNovos ?? {}),
      }
      const { error } = await supabase
        .from(TABELA[tipo] as 'abastecimento_diesel')
        .update(atualizacao as never)
        .eq('id', id)
      if (error) {
        return { ok: false, erro: mensagemErroSupabase(error, 'Não foi possível confirmar o lançamento.') }
      }
      await carregar()
      return { ok: true }
    },
    [nome, carregar],
  )

  const confirmarSemAlterar = useCallback(
    (tipo: TipoLancamentoFila, id: string) => confirmar(tipo, id),
    [confirmar],
  )

  const corrigirEConfirmar = useCallback(
    (tipo: TipoLancamentoFila, id: string, valoresNovos: Record<string, unknown>) =>
      confirmar(tipo, id, valoresNovos),
    [confirmar],
  )

  const cancelar = useCallback(
    async (tipo: TipoLancamentoFila, id: string, motivo: string) => {
      const { error } = await supabase
        .from(TABELA[tipo] as 'abastecimento_diesel')
        .update({ situacao: 'cancelado', cancelado_motivo: motivo } as never)
        .eq('id', id)
      if (error) {
        return { ok: false, erro: mensagemErroSupabase(error, 'Não foi possível cancelar.') }
      }
      await carregar()
      return { ok: true }
    },
    [carregar],
  )

  return {
    cancelar,
    carregando,
    erro,
    itens,
    confirmarSemAlterar,
    corrigirEConfirmar,
    recarregar: carregar,
  }
}
