// Tela Início (o "painel do cliente"): 4 números grandes com os dados reais da empresa logada
// e a seção "Precisa da sua decisão" (vazia por enquanto — sem fila de exceções construída).
// Fonte dos números: livro_custo + telemetria_diaria do Supabase, sempre calculados pelo sistema.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFrota, MES_ATUAL } from '@/hooks/use-frota'
import { PageTitulo, CartaoNumero, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'

export default function Inicio() {
  const navigate = useNavigate()
  const { carregando, erro, empresaNome, resumo } = useFrota(MES_ATUAL)
  const [mes] = useState(MES_ATUAL)

  return (
    <div className="space-y-8 pb-16">
      <PageTitulo titulo="Início" subtitulo={`Resumo de ${formatarMes(mes)} — ${empresaNome}`} />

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
                  ? `${formatarMoeda(resumo.custoTotal)} no mês em ${formatarNumeroBR(resumo.kmTotal)} km`
                  : 'Sem lançamentos no mês'
              }
            />
            <CartaoNumero
              rotulo="Economia no mês"
              valor={resumo.kmTotal > 0 ? formatarMoeda(resumo.economiaMes) : '—'}
              detalhe={
                resumo.kmTotal > 0
                  ? 'O que ficou abaixo do custo de referência'
                  : 'Sem quilometragem no mês'
              }
            />
            <CartaoNumero
              rotulo="Consumo médio"
              valor={resumo.kmTotal > 0 ? `${formatarNumeroBR(resumo.kmPorLitro)} km/l` : '—'}
              detalhe={
                resumo.kmTotal > 0
                  ? `${formatarNumeroBR(resumo.litrosTotal)} litros de diesel no mês`
                  : 'Sem abastecimentos no mês'
              }
            />
            <CartaoNumero
              rotulo="Pendências críticas"
              valor={String(resumo.pendenciasCriticas)}
              detalhe={
                resumo.pendenciasCriticas > 0 ? 'Precisam de decisão' : 'Nada urgente no momento'
              }
              alerta={resumo.pendenciasCriticas > 0}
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
        <Cartao className="p-6 text-sm">
          <p style={{ color: CORES.textoSecundario }}>
            Nada por aqui. Quando houver algo que dependa da sua decisão — um gasto fora do
            previsto, um consumo estranho, um documento vencendo — aparece nesta lista.
          </p>
        </Cartao>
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
