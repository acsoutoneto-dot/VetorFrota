// Leitor mínimo de .zip (guardado ou deflate), sem biblioteca externa: usa o
// descompactador do próprio navegador. Só devolve fotos e PDFs.
const MAX_ARQUIVOS = 200
const MAX_POR_ARQUIVO = 30 * 1024 * 1024

const TIPOS: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
}

export async function abrirZip(zip: File): Promise<File[]> {
  const bytes = new Uint8Array(await zip.arrayBuffer())
  const v = new DataView(bytes.buffer)
  let fim = bytes.length - 22
  while (fim >= 0 && v.getUint32(fim, true) !== 0x06054b50) fim--
  if (fim < 0) throw new Error('zip inválido')
  const total = v.getUint16(fim + 10, true)
  if (total > MAX_ARQUIVOS) throw new Error('zip com arquivos demais')
  let p = v.getUint32(fim + 16, true)
  const saida: File[] = []
  for (let i = 0; i < total; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('zip inválido')
    const metodo = v.getUint16(p + 10, true)
    const compactado = v.getUint32(p + 20, true)
    const tamanho = v.getUint32(p + 24, true)
    const nNome = v.getUint16(p + 28, true)
    const pulo = v.getUint16(p + 30, true) + v.getUint16(p + 32, true)
    const local = v.getUint32(p + 42, true)
    const nome = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nNome))
    p += 46 + nNome + pulo
    const base = nome.split('/').pop() ?? ''
    const tipo = TIPOS[base.split('.').pop()?.toLowerCase() ?? '']
    if (!tipo || base.startsWith('.') || tamanho > MAX_POR_ARQUIVO) continue
    const inicio = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true)
    const dados = new Blob([bytes.slice(inicio, inicio + compactado)])
    let conteudo: Blob = dados
    if (metodo === 8) {
      conteudo = await new Response(
        dados.stream().pipeThrough(new DecompressionStream('deflate-raw')),
      ).blob()
    } else if (metodo !== 0) continue
    saida.push(new File([conteudo], base, { type: tipo }))
  }
  return saida
}
