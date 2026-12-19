// Gravação da conferência no livro de custos (Supabase).
// Chamada pelo AppContext quando um lançamento é confirmado na fila:
// cada lançamento de origem (diesel/arla/despesa/viagem) vira UMA linha em
// livro_custo, apontando lancamento_origem_tipo/lancamento_origem_id.
// Idempotente: se a linha da origem já existe, ela é atualizada (nunca duplica).
// Movimentação de pneu não vira custo no livro (não tem valor de despesa).

import type { Database } from '@/lib/supabase/types'
import { supabase } from '@/lib/supabase/client'

type LivroInsert = Database['public']['Tables']['livro_custo']['Insert']
type CategoriaCusto = Database['public']['Enums']['categoria_custo']
type OrigemCusto = Database['public']['Enums']['origem_custo']
type FonteCusto = Database['public']['Enums']['fonte_custo']

type TipoLancamento = 'diesel' | 'arla' | 'despesa' | 'viagem' | 'pneu'

// Estado mínimo que a gravação precisa ler (o AppContext passa o estado atual)
export interface EstadoParaLivro {
  empresa: { id: string }
  diesel: Array<Record<string, unknown> & { id: string }>
  arla: Array<Record<string, unknown> & { id: string }>
  despesas: Array<Record<string, unknown> & { id: string }>
  viagens: Array<Record<string, unknown> & { id: string }>
}

export const TIPO_ORIGEM_LIVRO: Record<TipoLancamento, string> = {
  diesel: 'abastecimento_diesel',
  arla: 'abastecimento_arla',
  despesa: 'despesa',
  viagem: 'viagem_carga',
  pneu: 'movimentacao_pneu',
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null)

// data (date) a partir do ISO do lançamento
const soData = (v: unknown): string => {
  const s = str(v)
  if (!s) return new Date().toISOString().split('T')[0]
  return s.length > 10 ? s.slice(0, 10) : s
}

async function gravarLinha(row: LivroInsert, conferente: string): Promise<void> {
  const { error } = await supabase
    .from('livro_custo')
    .upsert(row, { onConflict: 'lancamento_origem_tipo,lancamento_origem_id' })
  if (error) {
    console.error('[livro_custo] falha ao gravar conferência:', error.message)
    return
  }
  // marca conferência na própria linha (por segurança, o upsert já traz valores)
  void conferente
}

// Grava (ou atualiza) a linha do livro_custo do lançamento conferido.
// Sem empresa real no estado demo (id != uuid), não há para onde gravar: sai em silêncio.
export async function gravarLivroCustoConferencia(
  tipo: TipoLancamento,
  id: string,
  valoresNovos: Record<string, unknown>,
  estado: EstadoParaLivro,
  conferente: string,
): Promise<void> {
  try {
    const empresaId = estado?.empresa?.id
    if (!empresaId || !/^[0-9a-f-]{36}$/i.test(empresaId)) return // estado demo

    const origemTipo = TIPO_ORIGEM_LIVRO[tipo]
    let base: Record<string, unknown> | null = null
    let caminhaoId: unknown = null
    let motoristaId: unknown = null
    let fonte: FonteCusto = 'lancado_pelo_gestor'
    let origem: OrigemCusto = 'viagem'
    let categoria: CategoriaCusto
    let valor: number | null = null
    let litros: number | null = null
    let km: number | null = null
    let data: string
    let descricao: string | null = null
    let cnpj: string | null = null
    let chaveNota: string | null = null
    let comprovante: string | null = null

    if (tipo === 'diesel') {
      const d = estado.diesel.find((x) => x.id === id)
      if (!d) return
      base = d
      categoria = 'diesel'
      valor = num(valoresNovos.valor_total) ?? num(d.valor_total)
      litros = num(d.litros)
      km = num(d.km)
      data = soData(d.data)
      descricao = `Diesel — ${str(d.posto_nome) ?? 'posto não informado'}`
      cnpj = str(d.cnpj_emitente)
      chaveNota = str(d.chave_acesso_nfe)
      comprovante = str(d.foto_comprovante)
      caminhaoId = d.caminhao_id
      motoristaId = d.motorista_id
      fonte = d.origem === 'lido_ia_foto' ? 'lido_de_foto_pela_ia' : 'digitado_pelo_motorista'
      origem = 'viagem'
    } else if (tipo === 'arla') {
      const a = estado.arla.find((x) => x.id === id)
      if (!a) return
      base = a
      categoria = 'arla'
      valor = num(valoresNovos.valor_total) ?? num(a.valor_total)
      litros = num(a.litros)
      km = num(a.km)
      data = soData(a.data)
      descricao = `ARLA 32 — ${str(a.posto_nome) ?? 'posto não informado'}`
      cnpj = str(a.cnpj_emitente)
      chaveNota = str(a.chave_acesso_nfe)
      comprovante = str(a.foto_comprovante)
      caminhaoId = a.caminhao_id
      motoristaId = a.motorista_id
      fonte = a.origem === 'lido_ia_foto' ? 'lido_de_foto_pela_ia' : 'digitado_pelo_motorista'
      origem = 'viagem'
    } else if (tipo === 'despesa') {
      const dp = estado.despesas.find((x) => x.id === id)
      if (!dp) return
      base = dp
      categoria = 'despesa_de_viagem'
      valor = num(valoresNovos.valor) ?? num(dp.valor)
      data = soData(dp.data)
      descricao = `${str(dp.categoria) ?? 'Despesa'} — ${str(dp.descricao) ?? ''}`.trim()
      comprovante = str(dp.foto_comprovante)
      caminhaoId = dp.caminhao_id
      motoristaId = dp.motorista_id
      fonte = dp.origem === 'lido_ia_foto' ? 'lido_de_foto_pela_ia' : 'digitado_pelo_motorista'
      origem = 'viagem'
    } else if (tipo === 'viagem') {
      const v = estado.viagens.find((x) => x.id === id)
      if (!v) return
      base = v
      categoria = 'outros'
      valor = num(valoresNovos.valor_total) ?? num(v.valor_total_produto) ?? 0
      data = soData(v.data)
      descricao = `Viagem NF ${str(v.numero_nf) ?? '—'} — ${str(v.produto) ?? ''}`.trim()
      chaveNota = str(v.chave_acesso_nfe)
      caminhaoId = v.caminhao_id
      motoristaId = v.motorista_id
      fonte = v.origem === 'lido_ia_foto' ? 'lido_de_foto_pela_ia' : 'digitado_pelo_motorista'
      origem = 'viagem'
    } else {
      return // pneu não vira linha de custo
    }

    if (!base) return

    const linha: LivroInsert = {
      empresa_id: empresaId,
      data,
      caminhao_id: (caminhaoId as string | null) ?? null,
      motorista_id: (motoristaId as string | null) ?? null,
      categoria,
      descricao,
      valor: valor ?? 0,
      litros,
      km,
      origem,
      fonte,
      situacao: 'conferido',
      cnpj_emitente: cnpj,
      chave_nota: chaveNota,
      link_comprovante: comprovante,
      lancamento_origem_tipo: origemTipo,
      lancamento_origem_id: id,
      criado_por: conferente,
      conferido_por: conferente,
      conferido_em: new Date().toISOString(),
    }
    if (valoresNovos && typeof valoresNovos.valor === 'number' && tipo === 'despesa') {
      linha.valor = valoresNovos.valor
    }

    await gravarLinha(linha, conferente)
  } catch (e) {
    console.error('[livro_custo] erro inesperado ao gravar conferência:', e)
  }
}
