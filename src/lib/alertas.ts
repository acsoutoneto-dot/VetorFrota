// Conferência automática da prestação: o que um conferente experiente olharia no papel.
// Só aponta; quem decide é uma pessoa.

import type {
  AbastecimentoArla,
  AbastecimentoDiesel,
  DespesaManutencao,
  MovimentacaoPneuLancamento,
  PeriodoViagens,
  ViagemCarga,
} from '@/types'
import { dataBR, diaDe } from '@/lib/datas'

export function alertasDoPeriodo(d: {
  periodo: PeriodoViagens
  viagens: ViagemCarga[]
  diesel: AbastecimentoDiesel[]
  arla: AbastecimentoArla[]
  despesas: DespesaManutencao[]
  pneus: MovimentacaoPneuLancamento[]
}): string[] {
  const { periodo } = d
  const avisos: string[] = []
  const inicio = diaDe(periodo.data_hora_inicial)
  const fim = periodo.data_hora_final ? diaDe(periodo.data_hora_final) : null
  const nKm = (n: number) => n.toLocaleString('pt-BR')

  const abastecimentos = [
    ...d.diesel.map((x) => ({ ...x, nome: 'Diesel' })),
    ...d.arla.map((x) => ({ ...x, nome: 'ARLA' })),
  ].filter((x) => x.situacao !== 'cancelado')

  for (const a of abastecimentos) {
    const quem = `${a.nome} de ${dataBR(a.data)} (${a.posto_nome})`
    if (a.km > 0 && a.km < periodo.km_saida) {
      avisos.push(`${quem}: KM ${nKm(a.km)} é menor que o KM de saída (${nKm(periodo.km_saida)}).`)
    }
    if (a.km > 0 && periodo.km_chegada && a.km > periodo.km_chegada) {
      avisos.push(
        `${quem}: KM ${nKm(a.km)} é maior que o KM de chegada (${nKm(periodo.km_chegada)}).`,
      )
    }
    // Preço vem arredondado no cupom: tolera 0,5% ou R$ 1.
    const conta = a.litros * a.preco_litro
    if (a.preco_litro > 0 && Math.abs(conta - a.valor_total) > Math.max(1, a.valor_total * 0.005)) {
      avisos.push(
        `${quem}: litros × preço dá R$ ${conta.toFixed(2).replace('.', ',')}, mas o total lançado é R$ ${a.valor_total.toFixed(2).replace('.', ',')}.`,
      )
    }
  }

  const datados = [
    ...abastecimentos.map((x) => ({ data: x.data, nome: `${x.nome} (${x.posto_nome})` })),
    ...d.despesas
      .filter((x) => x.situacao !== 'cancelado')
      .map((x) => ({ data: x.data, nome: `Despesa "${x.descricao || x.categoria}"` })),
  ]
  for (const x of datados) {
    if (x.data < inicio || (fim && x.data > fim)) {
      avisos.push(`${x.nome}: data ${dataBR(x.data)} está fora do período da prestação.`)
    }
  }

  if (!d.viagens.some((v) => v.situacao !== 'cancelado')) {
    avisos.push('Nenhuma viagem (nota fiscal) lançada nesta prestação.')
  }
  const temBorracharia = d.despesas.some(
    (x) => x.situacao !== 'cancelado' && /borrach|pneu/i.test(`${x.categoria} ${x.descricao}`),
  )
  if (temBorracharia && d.pneus.length === 0) {
    avisos.push('Há gasto com borracharia, mas nenhuma movimentação de pneu lançada.')
  }
  const semFoto = [...abastecimentos, ...d.despesas.filter((x) => x.situacao !== 'cancelado')].filter(
    (x) => !x.foto_comprovante,
  ).length
  if (semFoto > 0) {
    avisos.push(`${semFoto} lançamento${semFoto > 1 ? 's' : ''} sem foto do comprovante.`)
  }
  return avisos
}
