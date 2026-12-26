// Foto/PDF do comprovante de um lançamento, no bucket privado 'documentos-frota'.
// Caminho: <empresa_id>/comprovantes/<periodo_id>/<uuid>.<ext> — a primeira pasta é
// a empresa, e é ela que a regra de acesso do Storage confere.

import { supabase } from '@/lib/supabase/client'

const BUCKET = 'documentos-frota'
const TAMANHO_MAX = 10 * 1024 * 1024
const LADO_MAX = 2000

// Foto de celular tem 4–8 MB; reduzida continua legível e sobe rápido no 4G.
export async function reduzirFoto(arquivo: File): Promise<Blob> {
  const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
  const escala = Math.min(1, LADO_MAX / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * escala)
  canvas.height = Math.round(img.height * escala)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85))
  if (!blob) throw new Error('canvas')
  return blob
}

export async function enviarComprovante(
  arquivo: File,
  empresaId: string,
  periodoId: string,
): Promise<{ ok: true; caminho: string } | { ok: false; erro: string }> {
  const ehPdf = arquivo.type === 'application/pdf'
  if (!ehPdf && !arquivo.type.startsWith('image/')) {
    return { ok: false, erro: 'O comprovante precisa ser uma foto ou um PDF.' }
  }
  let conteudo: Blob = arquivo
  if (!ehPdf) {
    try {
      conteudo = await reduzirFoto(arquivo)
    } catch {
      return { ok: false, erro: 'Não consegui abrir essa foto. Tente em JPG ou PNG.' }
    }
  }
  if (conteudo.size > TAMANHO_MAX) {
    return { ok: false, erro: 'O arquivo passa de 10 MB. Envie um menor.' }
  }
  const caminho = `${empresaId}/comprovantes/${periodoId}/${crypto.randomUUID()}.${ehPdf ? 'pdf' : 'jpg'}`
  const { error } = await supabase.storage.from(BUCKET).upload(caminho, conteudo, {
    contentType: ehPdf ? 'application/pdf' : 'image/jpeg',
    upsert: false,
  })
  if (error) return { ok: false, erro: 'A foto não subiu. Confira a internet e tente de novo.' }
  return { ok: true, caminho }
}

/** Se o lançamento não foi salvo, não deixa a foto solta no armazenamento. */
export async function descartarComprovante(caminho: string): Promise<void> {
  await supabase.storage.from(BUCKET).remove([caminho])
}

/** Endereço temporário (1 hora) para ver o arquivo; o bucket não é público. */
export async function urlComprovante(caminho: string): Promise<string | null> {
  if (/^https?:\/\//.test(caminho)) return caminho
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(caminho, 3600)
  return error || !data ? null : data.signedUrl
}

export const ehPdf = (caminho: string) => /\.pdf(\?|$)/i.test(caminho)
