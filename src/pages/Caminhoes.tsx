// Tela Caminhões: lista dos cavalos da empresa logada (apelido, modelo, custo por km, km/l,
// pendências). Clicar em uma linha abre a ficha do caminhão. Tabela rola na horizontal no celular.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useFrota, MES_ATUAL } from '@/hooks/use-frota'
import { PageTitulo, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import type { CaminhaoResumo } from '@/hooks/use-frota'

export default function Caminhoes() {
  const navigate = useNavigate()
  const { carregando, erro, cavalos } = useFrota(MES_ATUAL)
  const [busca, setBusca] = useState('')

  const lista = cavalos
    .filter((c) => (busca ? c.apelido.toLowerCase().includes(busca.toLowerCase()) : true))
    .sort((a, b) => a.apelido.localeCompare(b.apelido, 'pt-BR'))

  return (
    <div className="space-y-6 pb-16">
      <PageTitulo titulo="Caminhões" subtitulo={`${cavalos.length} caminhões na frota`} />

      <div className="max-w-sm">
        <label htmlFor="busca-caminhao" className="sr-only">
          Buscar caminhão pela placa
        </label>
        <Input
          id="busca-caminhao"
          type="search"
          placeholder="Buscar pela placa…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="min-h-[44px] bg-white"
          style={{ borderColor: CORES.borda }}
        />
      </div>

      {erro && (
        <div
          className="rounded-xl border p-4 text-sm"
          style={{ borderColor: CORES.alerta, background: CORES.alertaFundo, color: CORES.texto }}
          role="alert"
        >
          Não foi possível carregar a lista de caminhões. Recarregue a página.
        </div>
      )}

      {carregando ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl bg-black/5" />
          ))}
        </div>
      ) : lista.length === 0 ? (
        <Cartao className="p-6 text-sm">
          <p style={{ color: CORES.textoSecundario }}>Nenhum caminhão encontrado.</p>
        </Cartao>
      ) : (
        <Cartao className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">Lista de caminhões da frota</caption>
            <thead>
              <tr
                className="border-b text-left"
                style={{ borderColor: CORES.borda, color: CORES.textoSecundario }}
              >
                <th scope="col" className="px-4 py-3 font-medium">
                  Caminhão
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Modelo
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Custo por km
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Consumo
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-center">
                  Pendências
                </th>
                <th scope="col" className="px-4 py-3" aria-hidden="true"></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => (
                <LinhaCaminhao key={c.id} c={c} onAbrir={() => navigate(`/caminhoes/${c.id}`)} />
              ))}
            </tbody>
          </table>
        </Cartao>
      )}
    </div>
  )
}

function LinhaCaminhao({ c, onAbrir }: { c: CaminhaoResumo; onAbrir: () => void }) {
  return (
    <tr
      className="border-b last:border-0 cursor-pointer hover:bg-black/[0.03] transition-colors"
      style={{ borderColor: CORES.borda }}
      onClick={onAbrir}
    >
      <td className="px-4 py-3">
        <span className="font-semibold" style={{ color: CORES.texto }}>
          {c.apelido}
        </span>
      </td>
      <td className="px-4 py-3" style={{ color: CORES.textoSecundario }}>
        {c.modelo !== 'Não informado' ? `${c.montadora} ${c.modelo}` : '—'}
      </td>
      <td className="px-4 py-3 text-right font-semibold" style={{ color: CORES.texto }}>
        {c.custoKm > 0 ? formatarMoeda(c.custoKm) : '—'}
      </td>
      <td className="px-4 py-3 text-right" style={{ color: CORES.texto }}>
        {c.kmPorLitro > 0 ? `${formatarNumeroBR(c.kmPorLitro)} km/l` : '—'}
      </td>
      <td className="px-4 py-3 text-center">
        {c.pendencias > 0 ? (
          <span
            className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold"
            style={{ background: CORES.alertaFundo, color: CORES.alerta }}
          >
            {c.pendencias}
          </span>
        ) : (
          <span className="text-xs" style={{ color: CORES.textoSecundario }}>
            Nenhuma
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onAbrir()
          }}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2"
          style={{ ['--tw-ring-color' as string]: CORES.oliva }}
          aria-label={`Abrir ficha do caminhão ${c.apelido}`}
        >
          <ChevronRight className="w-4 h-4" style={{ color: CORES.textoSecundario }} />
        </button>
      </td>
    </tr>
  )
}
