// Tela Motoristas: cada linha mostra nome (primeiro + segundo nome, do cadastro restrito),
// código M… e nota. Clicar abre a ficha básica. No celular, a tabela rola na horizontal.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useFrota } from '@/hooks/use-frota'
import { PageTitulo, Cartao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { Skeleton } from '@/components/ui/skeleton'
import type { MotoristaResumo } from '@/hooks/use-frota'

export default function Motoristas() {
  const navigate = useNavigate()
  const { carregando, erro, motoristas } = useFrota()
  const [busca, setBusca] = useState('')

  const lista = motoristas
    .filter((m) =>
      busca
        ? m.codigo.toLowerCase().includes(busca.toLowerCase()) ||
          (m.nome ?? '').toLowerCase().includes(busca.toLowerCase())
        : true,
    )
    .sort((a, b) => a.codigo.localeCompare(b.codigo, 'pt-BR'))

  return (
    <div className="space-y-6 pb-16">
      <PageTitulo titulo="Motoristas" subtitulo={`${motoristas.length} motoristas cadastrados`} />

      <div className="max-w-sm">
        <label htmlFor="busca-motorista" className="sr-only">
          Buscar motorista pelo código ou nome
        </label>
        <input
          id="busca-motorista"
          type="search"
          placeholder="Buscar pelo código ou nome…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="min-h-[44px] w-full rounded-lg border bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2"
          style={{
            borderColor: CORES.borda,
            color: CORES.texto,
            ['--tw-ring-color' as string]: CORES.oliva,
          }}
        />
      </div>

      {erro && (
        <div
          className="rounded-xl border p-4 text-sm"
          style={{ borderColor: CORES.alerta, background: CORES.alertaFundo, color: CORES.texto }}
          role="alert"
        >
          Não foi possível carregar a lista de motoristas. Recarregue a página.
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
          <p style={{ color: CORES.textoSecundario }}>Nenhum motorista encontrado.</p>
        </Cartao>
      ) : (
        <Cartao className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Lista de motoristas</caption>
            <thead>
              <tr
                className="border-b text-left"
                style={{ borderColor: CORES.borda, color: CORES.textoSecundario }}
              >
                <th scope="col" className="px-4 py-3 font-medium">
                  Código
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Nome
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Nota
                </th>
                <th scope="col" className="px-4 py-3" aria-hidden="true"></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((m) => (
                <tr
                  key={m.id}
                  className="border-b last:border-0 cursor-pointer hover:bg-black/[0.03]"
                  style={{ borderColor: CORES.borda }}
                  onClick={() => navigate(`/motoristas/${m.id}`)}
                >
                  <td
                    className="px-4 py-3 font-semibold tabular-nums"
                    style={{ color: CORES.texto }}
                  >
                    {m.codigo}
                  </td>
                  <td className="px-4 py-3" style={{ color: CORES.texto }}>
                    {m.nome ?? '—'}
                  </td>
                  <td className="px-4 py-3" style={{ color: CORES.textoSecundario }}>
                    {m.nota ?? 'sem dados ainda'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/motoristas/${m.id}`)
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2"
                      style={{ ['--tw-ring-color' as string]: CORES.oliva }}
                      aria-label={`Abrir ficha do motorista ${m.codigo}`}
                    >
                      <ChevronRight className="w-4 h-4" style={{ color: CORES.textoSecundario }} />
                    </button>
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

export type { MotoristaResumo }
