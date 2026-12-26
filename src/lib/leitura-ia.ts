// Leitura de comprovante por IA. A foto vai para a função "ler-comprovante" do Supabase, que
// guarda a chave do Google; o navegador nunca vê a chave. Nada é lançado sem a pessoa confirmar.

import { supabase } from '@/lib/supabase/client'
import { reduzirFoto } from '@/lib/comprovantes'

export type TipoLido = 'diesel' | 'arla' | 'despesa' | 'viagem' | 'adiantamento' | 'outro'

export interface DocumentoLido {
  tipo: TipoLido
  pagina: number | null
  data: string | null
  posto_nome: string | null
  km: number | null
  litros: number | null
  preco_litro: number | null
  valor_total: number | null
  categoria: string | null
  descricao: string | null
  numero_nf: string | null
  empresa_remetente: string | null
  empresa_destinataria: string | null
  produto: string | null
  quantidade: number | null
  unidade: string | null
  valor_unitario: number | null
  chave_acesso_nfe: string | null
  duvidas: string[]
}

type Leitura =
  | { ok: true; documentos: DocumentoLido[] }
  | { ok: false; erro: string; semChave?: boolean }

const paraBase64 = (b: Blob) =>
  new Promise<string>((ok, falha) => {
    const l = new FileReader()
    l.onload = () => ok(String(l.result).split(',')[1] ?? '')
    l.onerror = () => falha(l.error)
    l.readAsDataURL(b)
  })

export async function lerComprovante(arquivo: File, empresaId: string): Promise<Leitura> {
  const pdf = arquivo.type === 'application/pdf' || /\.pdf$/i.test(arquivo.name)
  if (pdf && arquivo.size > 10 * 1024 * 1024) return { ok: false, erro: 'O PDF passa de 10 MB.' }
  let base64: string
  try {
    base64 = await paraBase64(pdf ? arquivo : await reduzirFoto(arquivo))
  } catch {
    return { ok: false, erro: 'Não consegui abrir esse arquivo. Use JPG, PNG ou PDF.' }
  }
  const { data, error } = await supabase.functions.invoke('ler-comprovante', {
    body: { arquivo: base64, mime: pdf ? 'application/pdf' : 'image/jpeg', empresa_id: empresaId },
  })
  if (error || !data) {
    return { ok: false, erro: 'A leitura por IA não respondeu. Lance à mão ou tente de novo.' }
  }
  if (!data.ok) {
    return { ok: false, erro: String(data.erro ?? 'Não consegui ler.'), semChave: data.codigo === 'sem_chave' }
  }
  return { ok: true, documentos: data.documentos as DocumentoLido[] }
}

export interface LancamentoExistente {
  id: string
  data: string
  valor: number
  temFoto: boolean
}

/** Mesmo valor (ao centavo) e data a até 3 dias: é o mesmo gasto, não um novo. */
export function acharRepetido(
  valor: number,
  data: string,
  existentes: LancamentoExistente[],
): LancamentoExistente | undefined {
  if (!valor || !data) return undefined
  const dia = Date.parse(data)
  const candidatos = existentes.filter(
    (e) =>
      Math.round(e.valor * 100) === Math.round(valor * 100) &&
      Math.abs(Date.parse(e.data.slice(0, 10)) - dia) <= 3 * 864e5,
  )
  // Havendo dois iguais, primeiro o que ainda espera a foto.
  return candidatos.find((e) => !e.temFoto) ?? candidatos[0]
}
