// Ficha básica do motorista: código M…, nome, nota, caminhão principal, km e gastos do mês.
// A nota só existe quando há lançamentos; sem dados, mostra "sem dados ainda".

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useFrota, MES_ATUAL } from '@/hooks/use-frota'
import { PageTitulo, CartaoNumero, Cartao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'

export default function FichaMotorista() {
  const { id } = useParams<{ id: string }>()
  const { carregando, erro, fichaMotorista } = useFrota(MES_ATUAL, undefined, id)

  if (carregando) {
    return (
      <div className="space-y-4 pb-16">
        <Skeleton className="h-10 w-64 rounded-lg bg-black/5" />
        <Skeleton className="h-40 rounded-xl bg-black/5" />
      </div>
    )
  }

  if (erro || !fichaMotorista) {
    return (
      <div className="space-y-4 pb-16">
        <Link
          to="/motoristas"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2"
          style={{ color: CORES.oliva, ['--tw-ring-color' as string]: CORES.oliva }}
        >
          <ArrowLeft className="w-4 h-4" />
          Todos os motoristas
        </Link>
        <Cartao className="p-6 text-sm">
          <p style={{ color: CORES.textoSecundario }}>
            Motorista não encontrado. Volte para a lista e tente novamente.
          </p>
        </Cartao>
      </div>
    )
  }

  const { codigo, nome, nota, caminhaoApelido, kmMes, gastosMes, custoKmMes } = fichaMotorista

  return (
    <div className="space-y-6 pb-16">
      <Link
        to="/motoristas"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2"
        style={{ color: CORES.oliva, ['--tw-ring-color' as string]: CORES.oliva }}
      >
        <ArrowLeft className="w-4 h-4" />
        Todos os motoristas
      </Link>

      <PageTitulo titulo={`${codigo}${nome ? ` — ${nome}` : ''}`} subtitulo="Ficha do motorista" />

      <Cartao className="p-5">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Código
            </dt>
            <dd className="font-semibold mt-0.5 tabular-nums" style={{ color: CORES.texto }}>
              {codigo}
            </dd>
          </div>
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Nome
            </dt>
            <dd className="font-semibold mt-0.5" style={{ color: CORES.texto }}>
              {nome ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Caminhão principal
            </dt>
            <dd className="font-semibold mt-0.5" style={{ color: CORES.texto }}>
              {caminhaoApelido ?? 'Não definido'}
            </dd>
          </div>
          <div>
            <dt className="font-medium" style={{ color: CORES.textoSecundario }}>
              Nota
            </dt>
            <dd
              className="font-semibold mt-0.5"
              style={{ color: nota != null ? CORES.texto : CORES.textoSecundario }}
            >
              {nota != null ? nota.toFixed(1) : 'sem dados ainda'}
            </dd>
          </div>
        </dl>
      </Cartao>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CartaoNumero
          rotulo="Km no mês"
          valor={kmMes > 0 ? formatarNumeroBR(kmMes) : '—'}
          detalhe="Com este motorista"
        />
        <CartaoNumero
          rotulo="Gastos no mês"
          valor={gastosMes > 0 ? formatarMoeda(gastosMes) : '—'}
          detalhe="Diesel e despesas lançadas"
        />
        <CartaoNumero
          rotulo="Custo por km"
          valor={custoKmMes > 0 ? formatarMoeda(custoKmMes) : '—'}
          detalhe="Neste mês"
        />
      </div>
    </div>
  )
}
