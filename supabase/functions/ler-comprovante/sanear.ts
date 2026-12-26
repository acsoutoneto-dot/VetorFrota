// Confere o que a IA leu. O que não fecha vira dúvida para a pessoa olhar; nunca é "corrigido" calado.
export const TIPOS = ['diesel', 'arla', 'despesa', 'viagem', 'adiantamento', 'outro']
const TEXTOS = ['posto_nome', 'categoria', 'descricao', 'numero_nf', 'empresa_remetente', 'empresa_destinataria', 'produto', 'unidade']
const NUMEROS = ['km', 'litros', 'preco_litro', 'valor_total', 'quantidade', 'valor_unitario']

// Dígito verificador da chave da NF-e (44 números, módulo 11).
export function chaveValida(chave: string): boolean {
  if (!/^\d{44}$/.test(chave)) return false
  let soma = 0
  for (let i = 0; i < 43; i++) soma += Number(chave[42 - i]) * (2 + (i % 8))
  const resto = soma % 11
  return Number(chave[43]) === (resto < 2 ? 0 : 11 - resto)
}

// CPF que escape para um texto é removido.
const semCpf = (t: string) => t.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '').replace(/\s+/g, ' ').trim()

export function sanear(bruto: unknown, hoje: string): Record<string, unknown>[] {
  const lista = (bruto as { documentos?: unknown[] })?.documentos
  if (!Array.isArray(lista)) return []
  return lista.slice(0, 60).map((item) => {
    const d = (item ?? {}) as Record<string, unknown>
    const duvidas = (Array.isArray(d.duvidas) ? d.duvidas : [])
      .filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => semCpf(x).slice(0, 160)).slice(0, 5)
    const s: Record<string, unknown> = { tipo: TIPOS.includes(String(d.tipo)) ? d.tipo : 'outro' }
    for (const c of TEXTOS) s[c] = typeof d[c] === 'string' && d[c] ? semCpf(d[c] as string).slice(0, 120) || null : null
    for (const c of NUMEROS) s[c] = typeof d[c] === 'number' && Number.isFinite(d[c]) && (d[c] as number) > 0 ? d[c] : null
    s.pagina = typeof d.pagina === 'number' ? d.pagina : null

    const data = typeof d.data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.data) && !Number.isNaN(Date.parse(d.data)) ? d.data : null
    s.data = data
    if (!data) duvidas.push('Não consegui ler a data.')
    else if (data > hoje) duvidas.push('A data está no futuro.')
    else if (Date.parse(hoje) - Date.parse(data) > 180 * 864e5) duvidas.push('A data tem mais de 6 meses.')

    const chave = typeof d.chave_acesso_nfe === 'string' ? d.chave_acesso_nfe.replace(/\D/g, '') : ''
    s.chave_acesso_nfe = chaveValida(chave) ? chave : null
    if (chave && !s.chave_acesso_nfe) duvidas.push('A chave da nota não foi lida por inteiro e ficou de fora.')

    const conta = (a: unknown, b: unknown, t: unknown) =>
      typeof a === 'number' && typeof b === 'number' && typeof t === 'number' && Math.abs(a * b - t) > Math.max(0.5, t * 0.005)
    if (s.tipo === 'diesel' || s.tipo === 'arla') {
      if (!s.litros) duvidas.push('Não consegui ler os litros.')
      if (conta(s.litros, s.preco_litro, s.valor_total)) duvidas.push('Litros × preço não bate com o total (pode haver desconto).')
    }
    if (s.tipo === 'viagem' && conta(s.quantidade, s.valor_unitario, s.valor_total)) duvidas.push('Quantidade × valor unitário não bate com o total.')
    if (!s.valor_total) duvidas.push('Não consegui ler o valor.')
    s.duvidas = [...new Set(duvidas)]
    return s
  })
}
