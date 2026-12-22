// Relatório da prestação: a tela mostra o MESMO documento que vai para o PDF.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { montarHtmlPrestacao, type ComprovantePDF } from '@/lib/pdf/prestacao-contas'
import { ehPdf, urlComprovante } from '@/lib/comprovantes'
import { dataBR } from '@/lib/datas'
import { usePeriodoDetalhe, usePeriodos } from '@/hooks/use-periodos'
import { usePapel } from '@/hooks/use-papel'
import { Button } from '@/components/ui/button'

export default function RelatorioPrestacao() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { nome } = usePapel()
  const { periodos, empresaAtiva, carregando: carregandoLista, erro: erroLista } = usePeriodos()
  const periodoId = searchParams.get('id') ?? periodos[0]?.id
  const detalhe = usePeriodoDetalhe(periodoId)
  const { periodo, acerto, viagens, diesel, arla, despesas, adiantamentos } = detalhe

  const quadro = useRef<HTMLIFrameElement>(null)
  const [comprovantes, setComprovantes] = useState<ComprovantePDF[] | null>(null)
  const [semAbrir, setSemAbrir] = useState(0)
  const [altura, setAltura] = useState(1100)

  useEffect(() => {
    if (detalhe.carregando) return
    let ativo = true
    setComprovantes(null)
    const anexos = [
      ...despesas.map((x) => ({ ...x, titulo: x.descricao || x.categoria, arq: x.foto_comprovante })),
      ...diesel.map((x) => ({ ...x, titulo: `Diesel ${x.posto_nome}`, arq: x.foto_comprovante })),
      ...arla.map((x) => ({ ...x, titulo: `ARLA ${x.posto_nome}`, arq: x.foto_comprovante })),
      ...adiantamentos.map((x) => ({ ...x, titulo: 'Adiantamento', arq: x.comprovante_url })),
      ...viagens.map((x) => ({ ...x, titulo: `NF ${x.numero_nf}`, arq: x.foto_comprovante })),
    ].filter((x) => x.arq && x.situacao === 'conferido')
    Promise.all(
      anexos.map(async (x) => {
        const url = await urlComprovante(x.arq as string)
        return url
          ? { titulo: `${x.titulo} (${dataBR(x.data)})`, url, pdf: ehPdf(x.arq as string) }
          : null
      }),
    ).then((lista) => {
      if (!ativo) return
      const bons = lista.filter((x): x is ComprovantePDF => x !== null)
      setSemAbrir(lista.length - bons.length)
      setComprovantes(bons)
    })
    return () => {
      ativo = false
    }
  }, [detalhe.carregando, despesas, diesel, arla, adiantamentos, viagens])

  const html = useMemo(() => {
    if (!periodo || !acerto || !comprovantes) return null
    return montarHtmlPrestacao({
      periodo,
      acerto,
      comprovantes,
      viagens,
      diesel,
      arla,
      despesas,
      adiantamentos,
      diarias: detalhe.diarias,
      movimentacoesPneu: detalhe.movimentacoesPneu,
      conferenteNome: nome ?? 'Conferente',
      empresaNome: empresaAtiva?.nome,
    })
  }, [
    periodo,
    acerto,
    comprovantes,
    viagens,
    diesel,
    arla,
    despesas,
    adiantamentos,
    detalhe.diarias,
    detalhe.movimentacoesPneu,
    nome,
    empresaAtiva,
  ])

  if (erroLista || detalhe.erro) {
    return <div className="p-8 text-center">Não foi possível carregar este relatório.</div>
  }
  if (!carregandoLista && !periodoId) {
    return (
      <div className="p-8 text-center space-y-4">
        <p>Nenhuma prestação ainda. Abra um período de viagens primeiro.</p>
        <Button onClick={() => navigate('/periodos')}>Ir para Viagens</Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex items-end gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Voltar">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <label className="text-sm">
            <span className="block mb-1 text-slate-600">Prestação</span>
            <select
              value={periodoId ?? ''}
              onChange={(e) => setSearchParams({ id: e.target.value })}
              className="min-h-[44px] max-w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              {periodos.map((p) => (
                <option key={p.id} value={p.id}>
                  Nº {p.prestacao_numero} · {p.motorista_nome} · {p.cavalo_placa} ·{' '}
                  {dataBR(p.data_hora_inicial)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Button
          disabled={!html}
          onClick={() => quadro.current?.contentWindow?.print()}
          className="min-h-[44px] bg-[#5B6B3A] hover:bg-[#4d5c30] text-white font-bold"
        >
          <Printer className="w-4 h-4 mr-1.5" />
          Imprimir ou salvar em PDF
        </Button>
      </div>

      {semAbrir > 0 && (
        <p className="text-sm text-amber-800" role="alert">
          {semAbrir} comprovante(s) não abriram e ficaram fora deste relatório.
        </p>
      )}

      {html && !detalhe.carregando ? (
        <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white">
          <iframe
            ref={quadro}
            title="Prestação de contas"
            srcDoc={html}
            onLoad={(e) => {
              const doc = e.currentTarget.contentDocument
              if (doc) setAltura(doc.documentElement.scrollHeight + 8)
            }}
            style={{ width: '100%', minWidth: 760, height: altura, border: 0, display: 'block' }}
          />
        </div>
      ) : (
        <div className="h-96 rounded-xl bg-slate-100 animate-pulse" />
      )}
    </div>
  )
}
