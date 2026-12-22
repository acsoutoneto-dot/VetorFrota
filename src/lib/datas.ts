// Datas sem susto de fuso: o banco guarda "2026-07-01" (sem hora). new Date() lê
// isso como meia-noite UTC, que no Brasil ainda é o dia anterior (30/06).

/** Hoje no relógio de quem usa, como "2026-12-22". */
export function hojeLocal(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** "2026-07-01" ou data com hora -> "01/07/2026". */
export function dataBR(valor?: string | null): string {
  if (!valor) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [a, m, d] = valor.split('-')
    return `${d}/${m}/${a}`
  }
  return new Date(valor).toLocaleDateString('pt-BR')
}

/** Dia local de um valor com ou sem hora, como "2026-07-01". */
export function diaDe(valor: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor
  const d = new Date(valor)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Todos os dias entre duas datas, incluindo as pontas (máximo 62). */
export function diasEntre(inicio: string, fim: string): string[] {
  const dias: string[] = []
  const d = new Date(`${inicio}T12:00:00Z`)
  const ate = new Date(`${fim}T12:00:00Z`)
  while (d <= ate && dias.length < 62) {
    dias.push(d.toISOString().slice(0, 10))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return dias
}
