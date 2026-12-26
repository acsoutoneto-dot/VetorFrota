// Comprovantes do mês: busca por placa, motorista, posto ou valor, com a foto e a
// exportação para planilha (contador). Lançamento cancelado não aparece.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { usePapel } from '@/hooks/use-papel'
import { carregarEmpresaAtiva } from '@/hooks/use-periodos'
import { BotaoComprovante } from '@/components/periodos/BotaoComprovante'
import { AnexarComprovante } from '@/components/periodos/AnexarComprovante'
import { EnviarPacote } from '@/components/periodos/EnviarPacote'
import { Cartao, PageTitulo } from '@/components/ui/vetorfrota'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatarMoeda, formatarNumeroBR } from '@/lib/calculos'
import { dataBR, hojeLocal } from '@/lib/datas'

interface Linha {
  id: string
  tabela: string
  empresaId: string
  data: string
  tipo: string
  descricao: string
  placa: string
  motorista: string
  prestacao: number | null
  periodoId: string | null
  litros: number | null
  valor: number
  chave: string
  cnpj: string
  situacao: string
  foto?: string
}

type Registro = Record<string, unknown> & { id: string; data: string; periodo_id: string | null }

const texto = (v: unknown) => (v == null ? '' : String(v))
const semAcento = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

function limitesDoMes(mes: string) {
  const [ano, m] = mes.split('-').map(Number)
  return { inicio: `${mes}-01`, fim: new Date(Date.UTC(ano, m, 0)).toISOString().slice(0, 10) }
}

// Planilha brasileira: ponto e vírgula, vírgula decimal e BOM para o Excel ler os acentos.
// Texto que começa com = + - @ ganha apóstrofo para o Excel não executar como fórmula.
function campoCsv(v: string | number | null) {
  if (v == null) return ''
  if (typeof v === 'number') return v.toFixed(2).replace('.', ',')
  const seguro = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
  return `"${seguro.replace(/"/g, '""')}"`
}

function exportar(linhas: Linha[], mes: string) {
  const cab = [
    'Data',
    'Tipo',
    'Descrição',
    'Placa',
    'Motorista',
    'Prestação',
    'Litros',
    'Valor',
    'CNPJ do emitente',
    'Chave da nota',
    'Situação',
    'Tem comprovante',
  ]
  const corpo = linhas.map((l) =>
    [
      dataBR(l.data),
      l.tipo,
      l.descricao,
      l.placa,
      l.motorista,
      texto(l.prestacao),
      l.litros,
      l.valor,
      l.cnpj,
      l.chave ? `NFe ${l.chave}` : '',
      l.situacao === 'conferido' ? 'Conferido' : 'A conferir',
      l.foto ? 'Sim' : 'Não',
    ]
      .map(campoCsv)
      .join(';'),
  )
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + [cab.map(campoCsv).join(';'), ...corpo].join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = `comprovantes-${mes}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function Comprovantes() {
  const { empresaId, carregando: papelCarregando } = usePapel()
  const [mes, setMes] = useState(hojeLocal().slice(0, 7))
  const [busca, setBusca] = useState('')
  const [versao, setVersao] = useState(0)
  const [soSemFoto, setSoSemFoto] = useState(false)
  const [linhas, setLinhas] = useState<Linha[]>([])
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando')

  useEffect(() => {
    if (papelCarregando || !/^\d{4}-\d{2}$/.test(mes)) return
    let ativo = true
    const carregar = async () => {
      setEstado('carregando')
      const empresa = await carregarEmpresaAtiva(empresaId)
      if (!empresa) throw new Error('sem empresa')
      const { inicio, fim } = limitesDoMes(mes)
      const ler = async (tabela: 'abastecimento_diesel') => {
        const { data, error } = await supabase
          .from(tabela)
          .select('*')
          .eq('empresa_id', empresa.id)
          .neq('situacao', 'cancelado')
          .gte('data', inicio)
          .lte('data', fim)
          .order('data')
        if (error) throw error
        return (data ?? []) as unknown as Registro[]
      }
      const nomes = [
        'abastecimento_diesel',
        'abastecimento_arla',
        'despesa_viagem',
        'adiantamento',
        'viagem_carga',
      ]
      const [periodos, ...grupos] = await Promise.all([
        supabase
          .from('periodo_viagens')
          .select('id, prestacao_numero, motorista_nome, cavalo_placa')
          .eq('empresa_id', empresa.id),
        ...nomes.map((n) => ler(n as 'abastecimento_diesel')),
      ])
      if (periodos.error) throw periodos.error
      const porId = new Map((periodos.data ?? []).map((p) => [p.id, p]))
      const descrever: ((r: Registro) => [string, string])[] = [
        (r) => ['Diesel', texto(r.posto_nome)],
        (r) => ['ARLA', texto(r.posto_nome)],
        (r) => [texto(r.categoria) || 'Despesa', texto(r.descricao)],
        (r) => ['Adiantamento', texto(r.tipo)],
        (r) => ['Nota da carga', `NF ${texto(r.numero_nf)} · ${texto(r.empresa_remetente)}`],
      ]
      const todas = grupos.flatMap((grupo, i) =>
        grupo.map((r): Linha => {
          const p = r.periodo_id ? porId.get(r.periodo_id) : undefined
          const [tipo, descricao] = descrever[i](r)
          return {
            id: r.id,
            tabela: nomes[i],
            empresaId: empresa.id,
            data: r.data,
            tipo,
            descricao,
            placa: texto(r.cavalo_placa) || p?.cavalo_placa || '',
            motorista: p?.motorista_nome ?? '',
            prestacao: p?.prestacao_numero ?? null,
            periodoId: r.periodo_id,
            litros: r.litros == null ? null : Number(r.litros),
            valor: Number(r.valor_total ?? r.valor ?? r.valor_total_produto ?? 0),
            chave: texto(r.chave_acesso_nfe),
            cnpj: texto(r.cnpj_emitente),
            situacao: texto(r.situacao),
            foto: texto(r.foto_comprovante) || undefined,
          }
        }),
      )
      todas.sort((a, b) => a.data.localeCompare(b.data))
      if (ativo) {
        setLinhas(todas)
        setEstado('pronto')
      }
    }
    carregar().catch(() => ativo && setEstado('erro'))
    return () => {
      ativo = false
    }
  }, [mes, empresaId, papelCarregando, versao])

  const filtradas = useMemo(() => {
    const termos = semAcento(busca).split(/\s+/).filter(Boolean)
    return linhas.filter((l) => {
      if (soSemFoto && l.foto) return false
      const alvo = semAcento(
        `${l.tipo} ${l.descricao} ${l.placa} ${l.motorista} ${l.prestacao ?? ''} ${l.valor
          .toFixed(2)
          .replace('.', ',')} ${dataBR(l.data)} ${l.chave}`,
      )
      return termos.every((t) => alvo.includes(t))
    })
  }, [linhas, busca, soSemFoto])

  const semFoto = linhas.filter((l) => !l.foto).length

  return (
    <div className="space-y-5">
      <PageTitulo
        titulo="Comprovantes"
        subtitulo={
          estado === 'pronto'
            ? `${linhas.length} lançamento${linhas.length === 1 ? '' : 's'} no mês, ${semFoto} sem foto`
            : 'Notas e recibos do mês'
        }
      />
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:items-end">
        <label className="text-sm">
          <span className="block mb-1">Mês</span>
          <Input type="month" value={mes} onChange={(e) => setMes(e.target.value)} className="h-11" />
        </label>
        <label className="text-sm flex-1 sm:min-w-[220px]">
          <span className="block mb-1">Buscar</span>
          <span className="relative block">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" aria-hidden />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Placa, motorista, posto, valor…"
              className="h-11 pl-9"
            />
          </span>
        </label>
        <label className="flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={soSemFoto}
            onChange={(e) => setSoSemFoto(e.target.checked)}
          />
          Só sem foto
        </label>
        <EnviarPacote aoTerminar={() => setVersao((n) => n + 1)} />
        <Button
          className="min-h-[44px] bg-[#5B6B3A] hover:bg-[#4d5c30] text-white"
          disabled={estado !== 'pronto' || filtradas.length === 0}
          onClick={() => exportar(filtradas, mes)}
        >
          <Download className="w-4 h-4 mr-1.5" />
          Exportar planilha
        </Button>
      </div>

      {estado === 'erro' && (
        <Cartao className="p-6 text-sm">Não foi possível carregar os comprovantes.</Cartao>
      )}
      {estado === 'carregando' && <div className="h-64 rounded-xl bg-slate-100 animate-pulse" />}
      {estado === 'pronto' && filtradas.length === 0 && (
        <Cartao className="p-6 text-sm">
          {linhas.length === 0
            ? 'Nenhum lançamento neste mês. Escolha outro mês acima.'
            : 'Nada encontrado com essa busca.'}
        </Cartao>
      )}
      {estado === 'pronto' && filtradas.length > 0 && (
        <Cartao className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-slate-500">
                <th className="p-3">Data</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Descrição</th>
                <th className="p-3">Caminhão e motorista</th>
                <th className="p-3 text-right">Litros</th>
                <th className="p-3 text-right">Valor</th>
                <th className="p-3">Comprovante</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((l) => (
                <tr key={l.tipo + l.id} className="border-b last:border-0">
                  <td className="p-3 whitespace-nowrap">{dataBR(l.data)}</td>
                  <td className="p-3">{l.tipo}</td>
                  <td className="p-3">{l.descricao || '—'}</td>
                  <td className="p-3">
                    {l.placa || '—'}
                    <span className="block text-xs text-slate-500">
                      {l.motorista}
                      {l.periodoId && l.prestacao != null && (
                        <>
                          {' · '}
                          <Link to={`/periodo/${l.periodoId}`} className="underline">
                            prestação {l.prestacao}
                          </Link>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    {l.litros == null ? '—' : formatarNumeroBR(l.litros)}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">{formatarMoeda(l.valor)}</td>
                  <td className="p-3">
                    {l.foto || !l.periodoId ? (
                      <BotaoComprovante caminho={l.foto} />
                    ) : (
                      <AnexarComprovante
                        tabela={l.tabela}
                        id={l.id}
                        empresaId={l.empresaId}
                        periodoId={l.periodoId}
                        descricao={`${l.tipo} ${l.descricao}`}
                        aoAnexar={(foto) =>
                          setLinhas((ls) => ls.map((x) => (x.id === l.id ? { ...x, foto } : x)))
                        }
                      />
                    )}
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
