// Tela Custos: o livro de custos com filtros (mês, caminhão, motorista, origem, categoria)
// e exportação CSV. Enquanto não houver lançamentos, mostra a lista vazia com aviso claro.
// Datas no fuso de Brasília; valores em R$ com 2 casas; km inteiro.

import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { useFrota, MES_ATUAL } from '@/hooks/use-frota'
import { PageTitulo, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES, ROTULO_CATEGORIA, ROTULO_ORIGEM, ROTULO_FONTE, ROTULO_SITUACAO } from '@/lib/visual'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { LivroCustoLinha } from '@/hooks/use-frota'

const MESES: { valor: string; rotulo: string }[] = ultimosMeses(6)

export default function Custos() {
  const [mes, setMes] = useState(MES_ATUAL)
  const [caminhaoId, setCaminhaoId] = useState<string>('todos')
  const [motoristaId, setMotoristaId] = useState<string>('todos')
  const [origem, setOrigem] = useState<string>('todas')
  const [categoria, setCategoria] = useState<string>('todas')

  const { carregando, erro, livro: lancamentos, cavalos, motoristas } = useFrota(mes)

  const linhas = useMemo(
    () =>
      lancamentos.filter(
        (l) =>
          (caminhaoId === 'todos' || l.caminhaoId === caminhaoId) &&
          (motoristaId === 'todos' || l.motoristaId === motoristaId) &&
          (origem === 'todas' || l.origem === origem) &&
          (categoria === 'todas' || l.categoria === categoria),
      ),
    [lancamentos, caminhaoId, motoristaId, origem, categoria],
  )

  // REGRA DE INTEGRIDADE: o total só soma lançamentos CONFERIDOS
  // (a tabela continua listando pendentes e cancelados, com a situação visível)
  const total = linhas.filter((l) => l.situacao === 'conferido').reduce((s, l) => s + l.valor, 0)

  const exportarCsv = () => {
    const cabecalho = [
      'Data',
      'Caminhao',
      'Motorista',
      'Categoria',
      'Descricao',
      'Valor (R$)',
      'Litros',
      'Km',
      'Origem',
      'Fonte',
      'Situacao',
    ]
    const escapar = (v: string) => `"${v.replaceAll('"', '""')}"`
    const linhasCsv = linhas.map((l) =>
      [
        l.data,
        l.caminhaoApelido ?? '',
        l.motoristaNome ?? l.motoristaCodigo ?? '',
        ROTULO_CATEGORIA[l.categoria] ?? l.categoria,
        l.descricao ?? '',
        l.valor.toFixed(2).replace('.', ','),
        l.litros != null ? l.litros.toFixed(2).replace('.', ',') : '',
        l.km != null ? String(l.km) : '',
        ROTULO_ORIGEM[l.origem] ?? l.origem,
        ROTULO_FONTE[l.fonte] ?? l.fonte,
        ROTULO_SITUACAO[l.situacao] ?? l.situacao,
      ]
        .map(escapar)
        .join(';'),
    )
    const conteudo = '\uFEFF' + [cabecalho.map(escapar).join(';'), ...linhasCsv].join('\r\n')
    const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `custos-${mes}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 pb-16">
      <PageTitulo
        titulo="Custos"
        subtitulo="Todo gasto da frota, mês a mês"
        acoes={
          <Acao onClick={exportarCsv} disabled={linhas.length === 0}>
            <span className="inline-flex items-center gap-2">
              <Download className="w-4 h-4" />
              Exportar planilha
            </span>
          </Acao>
        }
      />

      {/* Filtros */}
      <Cartao className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Filtro id="f-mes" rotulo="Mês" valor={mes} onChange={setMes}>
            {MESES.map((m) => (
              <SelectItem key={m.valor} value={m.valor}>
                {m.rotulo}
              </SelectItem>
            ))}
          </Filtro>
          <Filtro id="f-caminhao" rotulo="Caminhão" valor={caminhaoId} onChange={setCaminhaoId}>
            <SelectItem value="todos">Todos</SelectItem>
            {cavalos.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.apelido}
              </SelectItem>
            ))}
          </Filtro>
          <Filtro id="f-motorista" rotulo="Motorista" valor={motoristaId} onChange={setMotoristaId}>
            <SelectItem value="todos">Todos</SelectItem>
            {motoristas.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.nome ?? m.codigo}
              </SelectItem>
            ))}
          </Filtro>
          <Filtro id="f-origem" rotulo="Origem" valor={origem} onChange={setOrigem}>
            <SelectItem value="todas">Todas</SelectItem>
            <SelectItem value="viagem">Viagem</SelectItem>
            <SelectItem value="patio">Pátio</SelectItem>
            <SelectItem value="administrativo">Administrativo</SelectItem>
          </Filtro>
          <Filtro id="f-categoria" rotulo="Categoria" valor={categoria} onChange={setCategoria}>
            <SelectItem value="todas">Todas</SelectItem>
            {Object.entries(ROTULO_CATEGORIA).map(([valor, rotulo]) => (
              <SelectItem key={valor} value={valor}>
                {rotulo}
              </SelectItem>
            ))}
          </Filtro>
        </div>
      </Cartao>

      {erro && (
        <div
          className="rounded-xl border p-4 text-sm"
          style={{ borderColor: CORES.alerta, background: CORES.alertaFundo, color: CORES.texto }}
          role="alert"
        >
          Não foi possível carregar os custos. Recarregue a página.
        </div>
      )}

      {/* Resumo curto: 2 números no máximo */}
      <div className="grid grid-cols-2 gap-4 max-w-md">
        <CartaoNumero rotulo="Total filtrado" valor={formatarMoeda(total)} />
        <CartaoNumero rotulo="Lançamentos" valor={String(linhas.length)} />
      </div>

      {/* Tabela */}
      {carregando ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-xl bg-black/5" />
          ))}
        </div>
      ) : linhas.length === 0 ? (
        <Cartao className="p-6 text-sm">
          <p style={{ color: CORES.textoSecundario }}>
            Nenhum custo lançado com estes filtros. Os gastos aparecem aqui assim que os relatórios
            das viagens forem conferidos.
          </p>
        </Cartao>
      ) : (
        <Cartao className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <caption className="sr-only">Livro de custos do mês</caption>
            <thead>
              <tr
                className="border-b text-left"
                style={{ borderColor: CORES.borda, color: CORES.textoSecundario }}
              >
                <th scope="col" className="px-4 py-3 font-medium">
                  Data
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Caminhão
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Motorista
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Categoria
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Descrição
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Valor
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Litros
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Km
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Origem
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Situação
                </th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr
                  key={l.id}
                  className="border-b last:border-0"
                  style={{ borderColor: CORES.borda }}
                >
                  <td
                    className="px-4 py-3 tabular-nums whitespace-nowrap"
                    style={{ color: CORES.texto }}
                  >
                    {formatarDia(l.data)}
                  </td>
                  <td
                    className="px-4 py-3 font-semibold whitespace-nowrap"
                    style={{ color: CORES.texto }}
                  >
                    {l.caminhaoApelido ?? '—'}
                  </td>
                  <td
                    className="px-4 py-3 tabular-nums whitespace-nowrap"
                    style={{ color: CORES.texto }}
                  >
                    {l.motoristaNome ?? l.motoristaCodigo ?? '—'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap" style={{ color: CORES.texto }}>
                    {ROTULO_CATEGORIA[l.categoria] ?? l.categoria}
                  </td>
                  <td
                    className="px-4 py-3 max-w-[260px] truncate"
                    style={{ color: CORES.textoSecundario }}
                  >
                    {l.descricao ?? '—'}
                  </td>
                  <td
                    className="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap"
                    style={{ color: CORES.texto }}
                  >
                    {formatarMoeda(l.valor)}
                  </td>
                  <td
                    className="px-4 py-3 text-right tabular-nums whitespace-nowrap"
                    style={{ color: CORES.texto }}
                  >
                    {l.litros != null ? formatarNumeroBR(l.litros) : '—'}
                  </td>
                  <td
                    className="px-4 py-3 text-right tabular-nums whitespace-nowrap"
                    style={{ color: CORES.texto }}
                  >
                    {l.km != null ? formatarNumeroBR(l.km) : '—'}
                  </td>
                  <td
                    className="px-4 py-3 whitespace-nowrap"
                    style={{ color: CORES.textoSecundario }}
                  >
                    {ROTULO_ORIGEM[l.origem] ?? l.origem}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className="text-xs rounded-full px-2 py-0.5"
                      style={
                        l.situacao === 'a_conferir'
                          ? { background: CORES.alertaFundo, color: CORES.alerta }
                          : { background: '#F0F1EC', color: CORES.textoSecundario }
                      }
                    >
                      {ROTULO_SITUACAO[l.situacao] ?? l.situacao}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Cartao>
      )}
    </div>
  )
}

function CartaoNumero({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl border bg-white p-5" style={{ borderColor: CORES.borda }}>
      <div className="text-sm font-medium" style={{ color: CORES.textoSecundario }}>
        {rotulo}
      </div>
      <div className="text-2xl font-bold mt-1 tabular-nums" style={{ color: CORES.texto }}>
        {valor}
      </div>
    </div>
  )
}

function Filtro({
  id,
  rotulo,
  valor,
  onChange,
  children,
}: {
  id: string
  rotulo: string
  valor: string
  onChange: (v: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium" style={{ color: CORES.textoSecundario }}>
        {rotulo}
      </label>
      <Select value={valor} onValueChange={onChange}>
        <SelectTrigger
          id={id}
          className="min-h-[44px] w-full bg-white"
          style={{ borderColor: CORES.borda }}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    </div>
  )
}

function formatarDia(data: string) {
  const [y, m, d] = data.split('-').map(Number)
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}

function ultimosMeses(n: number): { valor: string; rotulo: string }[] {
  const nomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const agora = new Date()
  const saida: { valor: string; rotulo: string }[] = []
  for (let i = 0; i < n; i++) {
    const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1)
    const valor = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    saida.push({ valor, rotulo: `${nomes[d.getMonth()]}/${d.getFullYear()}` })
  }
  return saida
}

export type { LivroCustoLinha }
