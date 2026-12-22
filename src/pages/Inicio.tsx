// Tela Início (o "painel do cliente"): 4 números grandes com os dados reais da empresa logada
// e a seção "Precisa da sua decisão" (lançamentos a conferir, prestações paradas, documentos).
// Fonte dos números: livro_custo + telemetria_diaria (ou prestações fechadas), sempre calculados pelo sistema.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFrota, useInicio, MES_ATUAL } from '@/hooks/use-frota'
import { PageTitulo, CartaoNumero, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'

export default function Inicio() {
  const navigate = useNavigate()
  const inicio = useInicio()
  // Sem escolha do usuário, abre no último mês que tem dado — nunca numa tela vazia.
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null)
  const mes = mesEscolhido ?? inicio.ultimoMes ?? MES_ATUAL
  const frota = useFrota(mes)
  const { empresaNome, resumo } = frota
  const carregando = frota.carregando || inicio.carregando
  const erro = frota.erro || inicio.erro
  const totalPendencias = inicio.pendencias.length

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <PageTitulo
          titulo="Início"
          subtitulo={carregando ? 'Carregando…' : `Resumo de ${formatarMes(mes)} — ${empresaNome}`}
        />
        <label className="text-sm" style={{ color: CORES.textoSecundario }}>
          <span className="block mb-1">Mês</span>
          <select
            value={mes}
            onChange={(e) => setMesEscolhido(e.target.value)}
            className="min-h-[44px] rounded-lg border bg-white px-3 text-sm"
            style={{ borderColor: CORES.borda, color: CORES.texto }}
          >
            {ultimosMeses(12).map((m) => (
              <option key={m} value={m}>
                {formatarMes(m)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!carregando && !erro && !mesEscolhido && mes !== MES_ATUAL && (
        <Cartao className="p-4 text-sm">
          {formatarMes(MES_ATUAL)} ainda não tem gasto conferido nem prestação fechada. Mostrando{' '}
          {formatarMes(mes)}, o último mês com dados.
        </Cartao>
      )}

      {erro && (
        <div
          className="rounded-xl border p-4 text-sm"
          style={{ borderColor: CORES.alerta, background: CORES.alertaFundo, color: CORES.texto }}
          role="alert"
        >
          Não foi possível carregar os dados. Verifique a conexão e recarregue a página.
        </div>
      )}

      {/* Máximo 4 números grandes por tela */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {carregando ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[110px] rounded-xl bg-black/5" />
          ))
        ) : (
          <>
            <CartaoNumero
              rotulo="Custo por km"
              valor={resumo.custoKm > 0 ? formatarMoeda(resumo.custoKm) : '—'}
              detalhe={
                resumo.custoKm > 0
                  ? `${formatarMoeda(resumo.custoTotal)} no mês em ${formatarNumeroBR(resumo.kmTotal, 0)} km`
                  : resumo.custoTotal > 0
                    ? `${formatarMoeda(resumo.custoTotal)} no mês, sem km para dividir`
                    : 'Nenhuma prestação fechada no mês'
              }
            />
            <CartaoNumero
              rotulo="Economia no mês"
              valor={resumo.economiaMes !== null ? formatarMoeda(resumo.economiaMes) : '—'}
              detalhe={
                resumo.economiaMes !== null
                  ? 'Diferença para a linha de base de cada caminhão'
                  : 'Falta cadastrar a linha de base para comparar'
              }
            />
            <CartaoNumero
              rotulo="Consumo médio"
              valor={resumo.kmPorLitro > 0 ? `${formatarNumeroBR(resumo.kmPorLitro)} km/l` : '—'}
              detalhe={
                resumo.kmTotal > 0
                  ? `${formatarNumeroBR(resumo.litrosTotal, 0)} litros de diesel no mês`
                  : 'Sem abastecimentos no mês'
              }
            />
            <CartaoNumero
              rotulo="Pendências"
              valor={String(totalPendencias)}
              detalhe={totalPendencias > 0 ? 'Veja a lista abaixo' : 'Nada urgente no momento'}
              alerta={totalPendencias > 0}
            />
          </>
        )}
      </div>

      <section aria-labelledby="decisoes-titulo">
        <div className="flex items-center justify-between mb-3">
          <h2 id="decisoes-titulo" className="text-lg font-bold" style={{ color: CORES.texto }}>
            Precisa da sua decisão
          </h2>
        </div>
        {totalPendencias > 0 ? (
          <Cartao className="text-sm divide-y">
            {inicio.pendencias.map((p) => (
              <Link
                key={p.link + p.texto}
                to={p.link}
                className="flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 hover:bg-black/5"
              >
                <span>{p.texto}</span>
                <span className="font-semibold shrink-0" style={{ color: CORES.oliva }}>
                  Resolver
                </span>
              </Link>
            ))}
          </Cartao>
        ) : (
          <Cartao className="p-6 text-sm">
            <p style={{ color: CORES.textoSecundario }}>
              {carregando ? 'Carregando…' : 'Nada por aqui. Lançamentos a conferir, prestações paradas e documentos vencendo aparecem nesta lista.'}
            </p>
          </Cartao>
        )}
      </section>

      <section aria-labelledby="atalhos-titulo">
        <h2 id="atalhos-titulo" className="text-lg font-bold mb-3" style={{ color: CORES.texto }}>
          Atalhos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Cartao className="p-5 flex flex-col gap-2">
            <span className="font-semibold" style={{ color: CORES.texto }}>
              Caminhões
            </span>
            <span className="text-sm" style={{ color: CORES.textoSecundario }}>
              Custo por km e consumo de cada caminhão
            </span>
            <Acao
              variante="contorno"
              className="mt-2 self-start"
              onClick={() => navigate('/caminhoes')}
            >
              Ver caminhões
            </Acao>
          </Cartao>
          <Cartao className="p-5 flex flex-col gap-2">
            <span className="font-semibold" style={{ color: CORES.texto }}>
              Motoristas
            </span>
            <span className="text-sm" style={{ color: CORES.textoSecundario }}>
              Como está a condução de cada um
            </span>
            <Acao
              variante="contorno"
              className="mt-2 self-start"
              onClick={() => navigate('/motoristas')}
            >
              Ver motoristas
            </Acao>
          </Cartao>
          <Cartao className="p-5 flex flex-col gap-2">
            <span className="font-semibold" style={{ color: CORES.texto }}>
              Custos
            </span>
            <span className="text-sm" style={{ color: CORES.textoSecundario }}>
              Todo gasto do mês, com filtros e planilha
            </span>
            <Acao
              variante="contorno"
              className="mt-2 self-start"
              onClick={() => navigate('/custos')}
            >
              Ver custos
            </Acao>
          </Cartao>
        </div>
      </section>
    </div>
  )
}

function ultimosMeses(n: number): string[] {
  const [ano, m] = MES_ATUAL.split('-').map(Number)
  return Array.from({ length: n }, (_, i) =>
    new Date(Date.UTC(ano, m - 1 - i, 1)).toISOString().slice(0, 7),
  )
}

function formatarMes(mes: string) {
  const [ano, m] = mes.split('-').map(Number)
  const nomes = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ]
  return `${nomes[m - 1]} de ${ano}`
}
