// Ficha do caminhão: cabeçalho (apelido, modelo, tanques, motorista principal, mês),
// 4 números, "de onde vem o custo por km" (barras por categoria), situação
// (documentos, revisão em dia, pneus, multas) e a linha do tempo única.
// Onde não há lançamento, aparece vazio/zerado — nunca inventado.

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useFrota, type LinhaTempoItem } from '@/hooks/use-frota'
import { PageTitulo, CartaoNumero, Cartao, Acao } from '@/components/ui/vetorfrota'
import {
  CORES,
  ROTULO_CATEGORIA,
  ROTULO_FONTE,
  ROTULO_ORIGEM,
  ORDEM_CATEGORIAS,
} from '@/lib/visual'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const MESES: { valor: string; rotulo: string }[] = ultimosMeses(3)

export default function FichaCaminhao() {
  const { id } = useParams<{ id: string }>()
  const [mes, setMes] = useState(MESES[0].valor)
  const { carregando, erro, ficha } = useFrota(mes, id)

  if (carregando) {
    return (
      <div className="space-y-4 pb-16">
        <Skeleton className="h-10 w-64 rounded-lg bg-black/5" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[110px] rounded-xl bg-black/5" />
          ))}
        </div>
      </div>
    )
  }

  if (erro || !ficha) {
    return (
      <div className="space-y-4 pb-16">
        <VoltarLink />
        <Cartao className="p-6 text-sm">
          <p style={{ color: CORES.textoSecundario }}>
            Caminhão não encontrado. Volte para a lista e tente novamente.
          </p>
        </Cartao>
      </div>
    )
  }

  const { caminhao, resumo, custoPorCategoria, situacao, linhaTempo } = ficha
  const categorias = ORDEM_CATEGORIAS.map((cat) => ({
    cat,
    ...(custoPorCategoria[cat] ?? { valor: 0, km: 0 }),
  })).filter((c) => c.valor > 0)

  const maiorCusto = Math.max(...categorias.map((c) => c.valor), 1)

  return (
    <div className="space-y-8 pb-16">
      <VoltarLink />

      <PageTitulo
        titulo={caminhao.apelido}
        subtitulo={
          caminhao.modelo !== 'Não informado'
            ? `${caminhao.montadora} ${caminhao.modelo}${caminhao.ano ? ` · ${caminhao.ano}` : ''}`
            : 'Modelo não informado pela transportadora'
        }
        acoes={
          <div className="flex items-center gap-2">
            <label htmlFor="mes-ficha" className="text-sm" style={{ color: CORES.textoSecundario }}>
              Mês
            </label>
            <Select value={mes} onValueChange={setMes}>
              <SelectTrigger
                id="mes-ficha"
                className="min-h-[44px] w-[180px] bg-white"
                style={{ borderColor: CORES.borda }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MESES.map((m) => (
                  <SelectItem key={m.valor} value={m.valor}>
                    {m.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {/* Cabeçalho da ficha */}
      <Cartao className="p-5">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Tanque
            </dt>
            <dd className="font-semibold mt-0.5" style={{ color: CORES.texto }}>
              {caminhao.capacidadeTanquesLitros
                ? `${formatarNumeroBR(caminhao.capacidadeTanquesLitros)} litros`
                : 'Não informado'}
            </dd>
            {caminhao.observacao && (
              <dd className="text-xs mt-0.5" style={{ color: CORES.textoSecundario }}>
                {caminhao.observacao}
              </dd>
            )}
          </div>
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Motorista principal
            </dt>
            <dd className="font-semibold mt-0.5" style={{ color: CORES.texto }}>
              {caminhao.motoristaCodigo ?? 'Não definido'}
            </dd>
          </div>
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Situação
            </dt>
            <dd className="font-semibold mt-0.5" style={{ color: CORES.texto }}>
              {caminhao.status === 'ativo'
                ? 'Em operação'
                : caminhao.status === 'parado'
                  ? 'Parado'
                  : 'Vendido'}
            </dd>
          </div>
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Mês
            </dt>
            <dd className="font-semibold mt-0.5" style={{ color: CORES.texto }}>
              {MESES.find((m) => m.valor === mes)?.rotulo}
            </dd>
          </div>
        </dl>
      </Cartao>

      {/* 4 números */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <CartaoNumero
          rotulo="Custo por km"
          valor={resumo.custoKm > 0 ? formatarMoeda(resumo.custoKm) : '—'}
          detalhe={
            resumo.custoKm > 0 ? `${formatarMoeda(resumo.custoTotal)} no mês` : 'Sem lançamentos'
          }
        />
        <CartaoNumero
          rotulo="Km rodados"
          valor={resumo.kmTotal > 0 ? formatarNumeroBR(resumo.kmTotal) : '—'}
          detalhe="No mês selecionado"
        />
        <CartaoNumero
          rotulo="Consumo médio"
          valor={resumo.kmPorLitro > 0 ? `${formatarNumeroBR(resumo.kmPorLitro)} km/l` : '—'}
          detalhe={
            resumo.litrosTotal > 0
              ? `${formatarNumeroBR(resumo.litrosTotal)} litros`
              : 'Sem abastecimentos'
          }
        />
        <CartaoNumero
          rotulo="Pendências"
          valor={String(resumo.pendenciasCriticas)}
          detalhe={
            resumo.pendenciasCriticas > 0 ? 'Verifique na lista abaixo' : 'Nenhuma no momento'
          }
          alerta={resumo.pendenciasCriticas > 0}
        />
      </div>

      {/* De onde vem o custo por km */}
      <section aria-labelledby="custo-titulo">
        <h2 id="custo-titulo" className="text-lg font-bold mb-3" style={{ color: CORES.texto }}>
          De onde vem o custo por km
        </h2>
        {categorias.length === 0 ? (
          <Cartao className="p-6 text-sm">
            <p style={{ color: CORES.textoSecundario }}>
              Ainda sem lançamentos neste mês. Quando houver gastos registrados, cada barra mostra
              quanto cada tipo de custo pesa em cada quilômetro.
            </p>
          </Cartao>
        ) : (
          <Cartao className="p-5 space-y-3">
            {categorias.map((c) => {
              const porKm = c.km > 0 ? c.valor / c.km : null
              const largura = Math.round((c.valor / maiorCusto) * 100)
              return (
                <div key={c.cat} className="flex items-center gap-3">
                  <span className="w-40 shrink-0 text-sm" style={{ color: CORES.texto }}>
                    {ROTULO_CATEGORIA[c.cat] ?? c.cat}
                  </span>
                  <div
                    className="flex-1 h-6 rounded-md overflow-hidden min-w-[80px]"
                    style={{ background: 'rgba(91,107,58,0.12)' }}
                    role="img"
                    aria-label={`${ROTULO_CATEGORIA[c.cat]}: ${formatarMoeda(c.valor)} no mês${
                      porKm ? `, ${formatarMoeda(porKm)} por km` : ''
                    }`}
                  >
                    <div
                      className="h-full rounded-md"
                      style={{ width: `${largura}%`, background: CORES.oliva }}
                    />
                  </div>
                  <span
                    className="w-32 shrink-0 text-right text-sm font-semibold tabular-nums"
                    style={{ color: CORES.texto }}
                  >
                    {porKm ? `${formatarMoeda(porKm)}/km` : formatarMoeda(c.valor)}
                  </span>
                </div>
              )
            })}
          </Cartao>
        )}
      </section>

      {/* Situação */}
      <section aria-labelledby="situacao-titulo">
        <h2 id="situacao-titulo" className="text-lg font-bold mb-3" style={{ color: CORES.texto }}>
          Situação
        </h2>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {(
            [
              ['Documentos', situacao.documentos],
              ['Revisão em dia', situacao.manutencao],
              ['Pneus', situacao.pneus],
              ['Multas', situacao.multas],
            ] as const
          ).map(([rotulo, estado]) => (
            <Cartao key={rotulo} className="p-4">
              <div className="text-sm font-medium" style={{ color: CORES.textoSecundario }}>
                {rotulo}
              </div>
              <div
                className="text-base font-semibold mt-1"
                style={{
                  color:
                    estado === 'atencao'
                      ? CORES.alerta
                      : estado === 'sem_informacao'
                        ? CORES.textoSecundario
                        : CORES.texto,
                }}
              >
                {estado === 'ok'
                  ? 'Em dia'
                  : estado === 'atencao'
                    ? 'Precisa de atenção'
                    : 'Sem informação'}
              </div>
            </Cartao>
          ))}
        </div>
      </section>

      {/* Linha do tempo única (mistura as origens) */}
      <section aria-labelledby="linha-tempo-titulo">
        <h2
          id="linha-tempo-titulo"
          className="text-lg font-bold mb-3"
          style={{ color: CORES.texto }}
        >
          O que aconteceu com este caminhão
        </h2>
        {linhaTempo.length === 0 ? (
          <Cartao className="p-6 text-sm">
            <p style={{ color: CORES.textoSecundario }}>
              Ainda sem registros neste mês. Tudo que acontecer com o caminhão — abastecimento,
              manutenção, despesa de viagem — aparece aqui em uma única linha do tempo.
            </p>
          </Cartao>
        ) : (
          <Cartao className="divide-y" style={{ borderColor: CORES.borda }}>
            {linhaTempo.map((item, i) => (
              <div key={i} className="p-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-sm font-semibold tabular-nums" style={{ color: CORES.texto }}>
                  {formatarDia(item.data)}
                </span>
                <span className="text-sm" style={{ color: CORES.texto }}>
                  {item.descricao}
                </span>
                {item.valor != null && (
                  <span
                    className="text-sm font-semibold tabular-nums"
                    style={{ color: CORES.texto }}
                  >
                    {formatarMoeda(item.valor)}
                  </span>
                )}
                <span
                  className="text-xs rounded-full px-2 py-0.5 ml-auto"
                  style={{ background: '#F0F1EC', color: CORES.textoSecundario }}
                >
                  {[ROTULO_ORIGEM[item.origem], ROTULO_FONTE[item.fonte]]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            ))}
          </Cartao>
        )}
      </section>
    </div>
  )
}

function VoltarLink() {
  return (
    <Link
      to="/caminhoes"
      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2"
      style={{ color: CORES.oliva, ['--tw-ring-color' as string]: CORES.oliva }}
    >
      <ArrowLeft className="w-4 h-4" />
      Todos os caminhões
    </Link>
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

export type { LinhaTempoItem }
