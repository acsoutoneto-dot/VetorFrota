// Upload e abertura de arquivos de documento/multa no bucket privado
// 'documentos-frota' (policies de RLS já criadas na migração da Fase B).
// Path no bucket: <empresa_id>/<documento|multa>/<uuid>.<ext>

import { supabase } from '@/lib/supabase/client'

const BUCKET = 'documentos-frota'
const TAMANHO_MAX = 10 * 1024 * 1024 // 10 MB
const TIPOS_ACEITOS = ['application/pdf', 'image/jpeg', 'image/png']

export async function uploadArquivoDoc(
  arquivo: File,
  empresaId: string,
  kind: 'documento' | 'multa',
  id: string,
): Promise<string> {
  if (arquivo.size > TAMANHO_MAX) {
    throw new Error('tamanho')
  }
  if (!TIPOS_ACEITOS.includes(arquivo.type)) {
    throw new Error('tipo')
  }
  const extensao =
    arquivo.type === 'application/pdf' ? 'pdf' : arquivo.type === 'image/png' ? 'png' : 'jpg'
  const path = `${empresaId}/${kind}/${crypto.randomUUID()}.${extensao}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, arquivo, {
    cacheControl: '3600',
    upsert: false,
    contentType: arquivo.type,
  })
  if (error) throw error
  return path
}

// Baixa o arquivo por URL assinada (bucket privado) e o abre numa aba nova.
// Devolve false quando não conseguiu (para a tela mostrar o aviso).
export async function abrirArquivoDoc(path: string): Promise<boolean> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60)
  if (error || !data) return false
  window.open(data.signedUrl, '_blank', 'noopener')
  return true
}
