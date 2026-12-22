// Geração do PDF da prestação de contas (janela de impressão A4, fonte Inter).
// Blocos na ordem do formulário em papel da Transalcool + acréscimos do sistema:
// 4 horários de cada viagem, chave da nota, link do comprovante e campos de aceite.
import type {
  PeriodoViagens,
  ViagemCarga,
  AbastecimentoDiesel,
  AbastecimentoArla,
  DespesaManutencao,
  Adiantamento,
  DiariaDia,
  MovimentacaoPneuLancamento,
} from '@/types'
import {
  calcularAcertoPeriodo,
  calcularAnaliticoPeriodo,
  calcularTemposViagem,
  formatarMoeda,
  formatarNumeroBR,
  formatarKm,
} from '@/lib/calculos'

export interface DadosPrestacaoPDF {
  periodo: PeriodoViagens
  viagens: ViagemCarga[]
  diesel: AbastecimentoDiesel[]
  arla: AbastecimentoArla[]
  despesas: DespesaManutencao[]
  adiantamentos: Adiantamento[]
  diarias: DiariaDia[]
  movimentacoesPneu?: MovimentacaoPneuLancamento[]
  conferenteNome: string
  empresaNome?: string
}

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

// Só aceita http(s) para o link do comprovante — nunca javascript:/data:
const safeHref = (raw?: string | null) => {
  if (!raw) return null
  try {
    const url = new URL(raw, window.location.origin)
    return url.protocol === 'https:' || url.protocol === 'http:' ? esc(url.href) : null
  } catch {
    return null
  }
}

const linkComprovante = (raw?: string | null) => {
  const href = safeHref(raw)
  return href
    ? `<a href="${href}" target="_blank" rel="noopener noreferrer">ver comprovante</a>`
    : '—'
}

const dataBR = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('pt-BR') : '—')
const horaBR = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '—'

function blocoPneus(movimentacoes?: MovimentacaoPneuLancamento[]) {
  if (!movimentacoes?.length) {
    return `<h2>Movimentação dos Pneus</h2>
  <table>
    <thead><tr><th>Data</th><th>Nº de fogo</th><th>Motivo</th><th>Posição anterior</th><th>Posição atual</th><th>Placa</th></tr></thead>
    <tbody><tr><td colspan="6">Sem movimentação de pneus neste período</td></tr></tbody>
  </table>`
  }
  const linhas = movimentacoes
    .map(
      (m) => `<tr>
        <td>${esc(dataBR(m.data))}</td>
        <td>${esc(m.numero_fogo)}</td>
        <td>${esc(m.motivo)}</td>
        <td>${esc(m.posicao_anterior)}</td>
        <td>${esc(m.posicao_atual)}</td>
        <td>${esc(m.placa_atual)}</td>
      </tr>`,
    )
    .join('')
  return `<h2>Movimentação dos Pneus</h2>
  <table>
    <thead><tr><th>Data</th><th>Nº de fogo</th><th>Motivo</th><th>Posição anterior</th><th>Posição atual</th><th>Placa</th></tr></thead>
    <tbody>${linhas}</tbody>
  </table>`
}

export function montarHtmlPrestacao(d: DadosPrestacaoPDF): string {
  const { periodo } = d
  const acerto = calcularAcertoPeriodo({
    periodo,
    adiantamentos: d.adiantamentos,
    diarias: d.diarias,
    despesas: d.despesas,
    diesel: d.diesel,
    arla: d.arla,
  })
  // REGRA DE INTEGRIDADE: PDF e totais mostram apenas lançamentos CONFERIDOS.
  // ARLA e média considerando apenas o diesel (Arla nunca soma aos litros de diesel)
  const arlaAtivos = d.arla.filter((a) => a.situacao === 'conferido')
  const arlaMotorista = arlaAtivos.reduce((s, a) => s + Number(a.valor_total || 0), 0)
  const arlaLitros = arlaAtivos.reduce((s, a) => s + Number(a.litros || 0), 0)
  const analitico = calcularAnaliticoPeriodo({ periodo, diesel: d.diesel, veiculoCavalo: null })
  const dieselAtivos = d.diesel.filter((ab) => ab.situacao === 'conferido')
  const totalDieselValor = dieselAtivos.reduce((s, ab) => s + Number(ab.valor_total || 0), 0)

  const faixas = new Map<number, { dias: number; total: number }>()
  for (const dia of d.diarias) {
    if (dia.tipo !== 'diaria') continue
    const f = faixas.get(dia.valor) ?? { dias: 0, total: 0 }
    f.dias += 1
    f.total += dia.valor
    faixas.set(dia.valor, f)
  }
  const contagemDiarias = [...faixas.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(
      ([valor, f]) =>
        `<tr><td>${f.dias} diária(s)</td><td class="num">${formatarMoeda(valor)}</td><td class="num">${formatarMoeda(f.total)}</td></tr>`,
    )
    .join('')

  const despesasRows = d.despesas
    .filter((dp) => dp.situacao === 'conferido')
    .map(
      (dp) => `<tr>
      <td>${esc(dataBR(dp.data))}</td>
      <td>${esc(dp.categoria)}</td>
      <td>${esc(dp.descricao)}</td>
      <td>${linkComprovante(dp.foto_comprovante)}</td>
      <td class="num">${formatarMoeda(dp.valor)}</td>
    </tr>`,
    )
    .join('')

  const adiantamentosRows = d.adiantamentos
    .filter((ad) => ad.situacao === 'conferido')
    .map(
      (ad) => `<tr>
       <td>${esc(dataBR(ad.data))}</td>
       <td>${esc(ad.tipo)}</td>
       <td>${linkComprovante(ad.comprovante_url)}</td>
       <td class="num">${formatarMoeda(ad.valor)}</td>
     </tr>`,
    )
    .join('')

  const dieselRows = dieselAtivos
    .map(
      (ab) => `<tr>
        <td>${esc(dataBR(ab.data))}</td>
        <td>${esc(ab.posto_nome)}</td>
        <td class="num">${formatarNumeroBR(ab.km, 0)}</td>
        <td class="num">${formatarNumeroBR(ab.litros, 2)}</td>
        <td class="num">${formatarMoeda(ab.preco_litro)}</td>
        <td class="num">${formatarMoeda(ab.valor_total)}</td>
        <td>${linkComprovante(ab.foto_comprovante)}</td>
      </tr>`,
    )
    .join('')

  const arlaRows = arlaAtivos
    .map(
      (ab) => `<tr>
      <td>${esc(dataBR(ab.data))}</td>
      <td>${esc(ab.posto_nome)}</td>
      <td class="num">${formatarNumeroBR(ab.litros, 2)}</td>
      <td class="num">${formatarMoeda(ab.valor_total)}</td>
      <td>${linkComprovante(ab.foto_comprovante)}</td>
    </tr>`,
    )
    .join('')

  const viagensRows = d.viagens
    .filter((v) => v.situacao === 'conferido')
    .map((v) => {
      const tempos = calcularTemposViagem(v, null)
      return `<tr>
        <td>${esc(dataBR(v.data))}</td>
        <td>${esc(v.numero_nf)}</td>
        <td class="chave">${esc(v.chave_acesso_nfe || '—')}</td>
        <td>${esc(v.empresa_remetente)}</td>
        <td>${esc(v.empresa_destinataria)}</td>
        <td>${esc(v.produto)}</td>
        <td class="num">${formatarNumeroBR(v.quantidade, 0)} ${esc(v.unidade)}</td>
        <td class="num">${formatarMoeda(v.valor_unitario)}</td>
        <td class="num">${formatarMoeda(v.valor_total_produto)}</td>
        <td>${esc(horaBR(v.chegada_base_carregar))}</td>
        <td>${esc(horaBR(v.saida_base_carregado))}</td>
        <td>${esc(horaBR(v.chegada_destino_descarregar))}</td>
        <td>${esc(horaBR(v.termino_descarregamento))}</td>
        <td>${esc(tempos.tempo_carga_texto || '—')} / ${esc(tempos.tempo_descarga_texto || '—')}</td>
        <td>${linkComprovante(v.foto_comprovante)}</td>
      </tr>`
    })
    .join('')

  const folgas = d.diarias
    .filter((f) => f.tipo === 'folga')
    .map((f) => `<tr><td>${esc(dataBR(f.data))}</td><td>${esc(f.observacao || '—')}</td></tr>`)
    .join('')

  const motorista = periodo.motorista_nome || '—'
  const conferente = d.conferenteNome || '—'

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Prestação de Contas nº ${periodo.prestacao_numero}</title>
<style>
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #1f2328; font-size: 10.5px; margin: 0; }
  h1 { font-size: 15px; margin: 0 0 2px; letter-spacing: 0.02em; }
  h2 { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #57606a; border-bottom: 0.6px solid #d0d7de; padding-bottom: 3px; margin: 16px 0 5px; }
  .cab { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.4px solid #1f2328; padding-bottom: 6px; }
  .num-prest { text-align: right; }
  .num-prest .n { font-size: 19px; font-weight: 800; }
  .grid-cab { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px 12px; margin-top: 8px; }
  .grid-cab div span { display: block; font-size: 8px; text-transform: uppercase; color: #57606a; }
  .grid-cab div b { font-weight: 600; }
  table { width: 100%; border-collapse: collapse; margin-top: 3px; }
  th { text-align: left; font-size: 8.5px; text-transform: uppercase; color: #57606a; font-weight: 600; border-bottom: 0.6px solid #d0d7de; padding: 3px 4px; }
  td { border-bottom: 0.4px solid #eaeef2; padding: 3px 4px; vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  td.num { text-align: right; font-variant-numeric: tabular-nums; }
  th.num { text-align: right; }
  .chave { font-family: 'JetBrains Mono', monospace; font-size: 8.5px; word-break: break-all; max-width: 150px; }
  a { color: #1f2328; text-decoration: underline; }
  .totais td { font-weight: 700; border-top: 0.8px solid #1f2328; }
  .destaque { display: flex; justify-content: space-between; border: 1px solid #1f2328; padding: 8px 10px; margin-top: 10px; font-weight: 800; font-size: 12px; }
  .resumo-linha { display: flex; justify-content: space-between; padding: 2px 0; }
  .resumo-linha b { font-variant-numeric: tabular-nums; }
  .aceite { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; }
  .aceite div { border-top: 0.8px solid #1f2328; padding-top: 4px; font-size: 9px; color: #57606a; }
  .aceite b { display: block; color: #1f2328; font-size: 10px; }
  @media print { a { color: #1f2328; } }
</style>
</head>
<body>
  <div class="cab">
    <div>
      <h1>PRESTAÇÃO Nº ${periodo.prestacao_numero} — PRESTAÇÃO DE CONTAS</h1>
      <div style="font-size:9.5px;color:#57606a">${esc(d.empresaNome || 'Empresa')} · acerto de viagem do motorista</div>
    </div>
    <div class="num-prest">
      <div style="font-size:8.5px;text-transform:uppercase;color:#57606a">Nº da prestação</div>
      <div class="n">${periodo.prestacao_numero}</div>
      <div style="font-size:9px">${esc(periodo.status === 'fechado' ? 'Fechado' : 'Aberto')}</div>
    </div>
  </div>

  <div class="grid-cab">
    <div><span>Motorista</span><b>${esc(motorista)}</b></div>
    <div><span>Cavalo mecânico</span><b>${esc(periodo.cavalo_placa)}</b></div>
    <div><span>Semirreboque 1</span><b>${esc(periodo.reboque01_placa ?? '—')}</b></div>
    <div><span>Semirreboque 2</span><b>${esc(periodo.reboque02_placa ?? '—')}</b></div>
    <div><span>Data inicial</span><b>${esc(dataBR(periodo.data_hora_inicial))}</b></div>
    <div><span>Data final</span><b>${esc(dataBR(periodo.data_hora_final))}</b></div>
    <div><span>KM saída</span><b>${esc(formatarKm(periodo.km_saida))}</b></div>
    <div><span>KM chegada</span><b>${esc(periodo.km_chegada != null ? formatarKm(periodo.km_chegada) : '—')}</b></div>
  </div>

  <h2>Despesas e Manutenção</h2>
  <table>
    <thead><tr><th>Data</th><th>Item</th><th>Descrição</th><th>Comprovante</th><th class="num">Valor</th></tr></thead>
    <tbody>${despesasRows || '<tr><td colspan="5">—</td></tr>'}
      <tr class="totais"><td colspan="4">Total das despesas</td><td class="num">${formatarMoeda(acerto.total_despesas)}</td></tr>
    </tbody>
  </table>

  <h2>Adiantamentos</h2>
  <table>
    <thead><tr><th>Data</th><th>Tipo</th><th>Comprovante</th><th class="num">Valor</th></tr></thead>
    <tbody>${adiantamentosRows || '<tr><td colspan="4">—</td></tr>'}
      <tr class="totais"><td colspan="3">Total dos adiantamentos</td><td class="num">${formatarMoeda(acerto.soma_adiantamentos)}</td></tr>
    </tbody>
  </table>

  <h2>Dias de Folga</h2>
  <table>
    <thead><tr><th>Data</th><th>Motivo</th></tr></thead>
    <tbody>${folgas || '<tr><td colspan="2">Nenhum dia de folga no período</td></tr>'}</tbody>
  </table>

  <h2>Contagem de Diárias</h2>
  <table>
    <thead><tr><th>Faixa</th><th class="num">Valor unitário</th><th class="num">Total</th></tr></thead>
    <tbody>${contagemDiarias || '<tr><td colspan="3">—</td></tr>'}
      <tr class="totais"><td colspan="2">Total das diárias</td><td class="num">${formatarMoeda(acerto.total_diarias)}</td></tr>
    </tbody>
  </table>

  <h2>Resumo</h2>
  <div>
    <div class="resumo-linha"><span>Saldo anterior (crédito de viagem)</span><b>${formatarMoeda(acerto.saldo_anterior)}</b></div>
    <div class="resumo-linha"><span>(+) Adiantamentos recebidos</span><b>${formatarMoeda(acerto.soma_adiantamentos)}</b></div>
    <div class="resumo-linha"><span>(−) Diárias</span><b>${formatarMoeda(acerto.total_diarias)}</b></div>
    <div class="resumo-linha"><span>(−) Despesas e manutenção</span><b>${formatarMoeda(acerto.total_despesas)}</b></div>
    <div class="resumo-linha"><span>(−) Combustível pago pelo motorista</span><b>${formatarMoeda(acerto.combustivel_motorista)}</b></div>
  </div>
  <div class="destaque"><span>${esc(acerto.resultado_texto)}</span><span>${formatarMoeda(Math.abs(acerto.resultado))}</span></div>

  <h2>Relatório de Abastecimentos — Óleo Diesel</h2>
  <table>
    <thead><tr><th>Data</th><th>Posto</th><th class="num">KM</th><th class="num">Quantidade (L)</th><th class="num">Valor/litro</th><th class="num">Valor total</th><th>Comprovante</th></tr></thead>
    <tbody>${dieselRows || '<tr><td colspan="7">—</td></tr>'}
      <tr class="totais"><td colspan="3">Total combustível</td><td class="num">${formatarNumeroBR(analitico.total_diesel_litros, 2)}</td><td></td><td class="num">${formatarMoeda(totalDieselValor)}</td><td></td></tr>
    </tbody>
  </table>

  <h2>Relatório de Abastecimentos — ARLA 32</h2>
  <table>
    <thead><tr><th>Data</th><th>Posto</th><th class="num">Quantidade (L)</th><th class="num">Valor total</th><th>Comprovante</th></tr></thead>
    <tbody>${arlaRows || '<tr><td colspan="5">—</td></tr>'}
      <tr class="totais"><td colspan="2">Total de ARLA</td><td class="num">${formatarNumeroBR(arlaLitros, 2)}</td><td class="num">${formatarMoeda(arlaMotorista)}</td><td></td></tr>
    </tbody>
  </table>

  <h2>Dados Analíticos</h2>
  <table>
    <thead><tr><th class="num">KM saída</th><th class="num">KM chegada</th><th class="num">Distância percorrida</th><th class="num">Média geral (km/L)</th><th class="num">Total combust.</th><th class="num">Total de ARLA</th></tr></thead>
    <tbody><tr>
      <td class="num">${esc(formatarKm(periodo.km_saida))}</td>
      <td class="num">${esc(periodo.km_chegada != null ? formatarKm(periodo.km_chegada) : '—')}</td>
      <td class="num">${esc(formatarKm(analitico.distancia_percorrida))}</td>
      <td class="num">${analitico.media_kml.toFixed(2)}</td>
      <td class="num">${formatarNumeroBR(analitico.total_diesel_litros, 2)} L</td>
      <td class="num">${formatarNumeroBR(arlaLitros, 2)} L</td>
    </tr></tbody>
  </table>

  <h2>Dados das Viagens</h2>
  <table>
    <thead><tr>
      <th>Data</th><th>NF</th><th>Chave da nota</th><th>Remetente</th><th>Destinatária</th><th>Produto</th>
      <th class="num">Quant.</th><th class="num">V. unit.</th><th class="num">V. total</th>
      <th>Chegada carregar</th><th>Saída carregado</th><th>Chegada descarregar</th><th>Fim descarga</th><th>Carga/descarga</th><th>Comprov.</th>
    </tr></thead>
    <tbody>${viagensRows || '<tr><td colspan="15">—</td></tr>'}</tbody>
  </table>

  ${blocoPneus(d.movimentacoesPneu)}

  <div class="aceite">
    <div><b>Motorista</b>${esc(motorista)} — aceite e concordância do acerto acima</div>
    <div><b>Conferente</b>${esc(conferente)} — conferência dos lançamentos e do cálculo</div>
  </div>
</body>
</html>`
}

export function imprimirPrestacao(html: string) {
  const janela = window.open('', '_blank', 'width=900,height=1000')
  if (!janela) return false
  janela.document.write(html)
  janela.document.close()
  janela.focus()
  return true
}
