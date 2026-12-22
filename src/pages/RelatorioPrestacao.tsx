import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Printer, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { montarHtmlPrestacao, imprimirPrestacao } from '@/lib/pdf/prestacao-contas'
import { usePeriodoDetalhe } from '@/hooks/use-periodos'
import { usePapel } from '@/hooks/use-papel'
import { supabase } from '@/lib/supabase/client'
import {
  calcularAcertoPeriodo,
  calcularAnaliticoPeriodo,
  calcularTemposViagem,
  formatarMoeda,
  formatarNumeroBR,
  formatarKm,
} from '@/lib/calculos'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

function useUltimoPeriodoId(): { id: string | undefined; carregando: boolean } {
  const [id, setId] = useState<string | undefined>(undefined)
  const [carregando, setCarregando] = useState(true)
  useEffect(() => {
    let ativo = true
    supabase
      .from('periodo_viagens')
      .select('id')
      .order('criado_em', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (ativo) {
          setId(data?.id)
          setCarregando(false)
        }
      })
    return () => {
      ativo = false
    }
  }, [])
  return { id, carregando }
}

export default function RelatorioPrestacao() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { nome } = usePapel()

  const idDaUrl = searchParams.get('id') || undefined
  const { id: ultimoPeriodoId, carregando: carregandoUltimo } = useUltimoPeriodoId()
  const periodoId = idDaUrl ?? (!carregandoUltimo ? ultimoPeriodoId : undefined)

  const {
    carregando: carregandoDetalhe,
    erro,
    periodo,
    cavalo,
    viagens: viagensPeriodo,
    diesel: dieselPeriodo,
    arla: arlaPeriodo,
    despesas: despesasPeriodo,
    adiantamentos: adiantamentosPeriodo,
    diarias: diariasPeriodo,
    checklists: checklistsPeriodo,
    movimentacoesPneu,
  } = usePeriodoDetalhe(periodoId)

  const [empresa, setEmpresa] = useState<{ nome: string; cidade_uf: string | null } | null>(null)
  useEffect(() => {
    if (!periodo?.empresa_id) return
    let ativo = true
    supabase
      .from('empresa')
      .select('nome, cidade_uf')
      .eq('id', periodo.empresa_id)
      .maybeSingle()
      .then(({ data }) => {
        if (ativo) setEmpresa(data)
      })
    return () => {
      ativo = false
    }
  }, [periodo?.empresa_id])

  const acerto = useMemo(() => {
    if (!periodo) return null
    return calcularAcertoPeriodo({
      periodo,
      adiantamentos: adiantamentosPeriodo,
      diarias: diariasPeriodo,
      despesas: despesasPeriodo,
      diesel: dieselPeriodo,
      arla: arlaPeriodo,
    })
  }, [periodo, adiantamentosPeriodo, diariasPeriodo, despesasPeriodo, dieselPeriodo, arlaPeriodo])

  const analitico = useMemo(() => {
    if (!periodo) return null
    return calcularAnaliticoPeriodo({
      periodo,
      diesel: dieselPeriodo,
      veiculoCavalo: cavalo,
    })
  }, [periodo, dieselPeriodo, cavalo])

  if (carregandoDetalhe || carregandoUltimo) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <div className="h-10 w-80 rounded bg-slate-100 animate-pulse" />
        <div className="h-96 rounded-xl bg-slate-100 animate-pulse" />
      </div>
    )
  }

  if (erro) {
    return <div className="p-8 text-center">Não foi possível carregar este relatório.</div>
  }

  if (!periodo || !acerto || !analitico) {
    return (
      <div className="p-8 text-center space-y-4">
        <div>Nenhum período disponível ainda. Abra um Período de Viagens primeiro.</div>
        <Button onClick={() => navigate('/periodos')}>Ir para Períodos</Button>
      </div>
    )
  }

  const handleImprimir = () => {
    // PDF na ordem dos blocos do formulário de papel + acréscimos do sistema
    const html = montarHtmlPrestacao({
      periodo,
      viagens: viagensPeriodo,
      diesel: dieselPeriodo,
      arla: arlaPeriodo,
      despesas: despesasPeriodo,
      adiantamentos: adiantamentosPeriodo,
      diarias: diariasPeriodo,
      movimentacoesPneu,
      conferenteNome: nome ?? 'Conferente',
      empresaNome: empresa?.nome,
    })
    const ok = imprimirPrestacao(html)
    if (!ok) toast.error('Permita o pop-up para gerar o PDF da prestação de contas.')
  }

  return (
    <div className="space-y-6">
      {/* Barra de Ações (Oculta na impressão) */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-slate-600">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Voltar
          </Button>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Visualização da Prestação de Contas
            </h1>
            <p className="text-xs text-slate-500">
              Reprodução fiel das 2 páginas do formulário real + novos blocos (horários
              carga/descarga e checklist).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handleImprimir}
            className="bg-[#5B6B3A] hover:bg-[#4d5c30] text-white font-bold text-xs"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Imprimir / Salvar como PDF
          </Button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FOLHA OFICIAL 1: PRESTAÇÃO DE CONTAS (PÁGINA 1)                          */}
      {/* ========================================================================= */}
      <div className="bg-white text-slate-950 p-6 sm:p-8 rounded-xl shadow-lg border border-slate-300 max-w-4xl mx-auto font-sans print:shadow-none print:border-none print:p-0 print:m-0">
        {/* Cabeçalho da Empresa */}
        <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-slate-950 text-white rounded font-black flex items-center justify-center text-xl">
              {(empresa?.nome || 'EM').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-xs uppercase font-extrabold tracking-wider text-slate-600">
                {empresa?.nome || 'Empresa'}
              </div>
              <div className="text-lg font-black text-slate-950 uppercase tracking-tight">
                Prestação de Contas de Viagens
              </div>
              <div className="text-[11px] text-slate-600">
                Matriz: {empresa?.cidade_uf || '—'} · Sem Telemetria / Rastreador Rodoviário
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs uppercase font-bold text-slate-500">Número Sequencial</div>
            <div className="text-2xl font-black font-mono text-slate-950">
              #{periodo.prestacao_numero}
            </div>
            <Badge variant="outline" className="text-[10px] font-bold border-slate-900 uppercase">
              {periodo.status}
            </Badge>
          </div>
        </div>

        {/* 1. DADOS CADASTRAIS DO CONJUNTO E PERÍODO */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-3 border-b text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Motorista</span>
            <span className="font-bold text-slate-900">{periodo.motorista_nome}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Cavalo Mecânico
            </span>
            <span className="font-mono font-bold text-slate-900">{periodo.cavalo_placa}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Semirreboque 1</span>
            <span className="font-mono text-slate-800">{periodo.reboque01_placa || '—'}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Semirreboque 2</span>
            <span className="font-mono text-slate-800">{periodo.reboque02_placa || '—'}</span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Data/Hora Saída
            </span>
            <span className="font-mono text-slate-800">
              {new Date(periodo.data_hora_inicial).toLocaleString('pt-BR')}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              Data/Hora Chegada
            </span>
            <span className="font-mono text-slate-800">
              {periodo.data_hora_final
                ? new Date(periodo.data_hora_final).toLocaleString('pt-BR')
                : 'Em trânsito'}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">KM Saída</span>
            <span className="font-mono font-bold text-slate-900">
              {formatarKm(periodo.km_saida)}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">KM Chegada</span>
            <span className="font-mono font-bold text-slate-900">
              {periodo.km_chegada ? formatarKm(periodo.km_chegada) : '—'}
            </span>
          </div>
        </div>

        {/* 2. DADOS ANALÍTICOS (PROVA DO TESTE 7.2) */}
        <div className="py-3 border-b space-y-2">
          <div className="text-xs uppercase font-extrabold tracking-wider text-slate-700 bg-slate-100 p-1.5 rounded">
            Dados Analíticos do Período (Seção 7.2)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2 border rounded bg-slate-50/50">
              <span className="text-[10px] text-slate-500 block">Distância Percorrida</span>
              <span className="font-mono font-bold text-sm text-slate-900">
                {formatarKm(analitico.distancia_percorrida)}
              </span>
            </div>
            <div className="p-2 border rounded bg-slate-50/50">
              <span className="text-[10px] text-slate-500 block">Diesel S10 Total</span>
              <span className="font-mono font-bold text-sm text-slate-900">
                {formatarNumeroBR(analitico.total_diesel_litros, 2)} L
              </span>
            </div>
            <div className="p-2 border rounded bg-slate-50/50">
              <span className="text-[10px] text-slate-500 block">{analitico.rotulo_media}</span>
              <span className="font-mono font-black text-sm text-slate-950">
                {analitico.media_kml.toFixed(2)} km/L
              </span>
            </div>
            <div className="p-2 border rounded bg-slate-50/50">
              <span className="text-[10px] text-slate-500 block">Meta Frota</span>
              <span className="font-mono font-semibold text-sm text-slate-800">
                {cavalo?.media_referencia_kml?.toFixed(2) || '2.45'} km/L (±
                {cavalo?.tolerancia_percentual || 5}%)
              </span>
            </div>
          </div>
        </div>

        {/* 3. RESUMO DO ACERTO FINANCEIRO (PROVA DO TESTE 7.1) */}
        <div className="py-3 border-b space-y-2">
          <div className="text-xs uppercase font-extrabold tracking-wider text-slate-700 bg-slate-100 p-1.5 rounded flex justify-between">
            <span>Demonstrativo do Acerto de Viagem (Seção 7.1)</span>
            <span className="font-mono">{acerto.resultado_texto}</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs pt-1">
            {/* Crédito */}
            <div className="border rounded p-2.5 space-y-1 bg-emerald-50/30">
              <div className="font-bold text-emerald-950 uppercase text-[11px] border-b pb-1">
                Créditos do Motorista (+)
              </div>
              <div className="flex justify-between py-0.5">
                <span>Saldo trazido do período anterior:</span>
                <span className="font-mono font-bold">{formatarMoeda(acerto.saldo_anterior)}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>Adiantamentos da empresa:</span>
                <span className="font-mono font-bold">
                  {formatarMoeda(acerto.soma_adiantamentos)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-t border-emerald-200 font-extrabold text-emerald-900">
                <span>Total Crédito de Viagem:</span>
                <span className="font-mono">{formatarMoeda(acerto.credito_viagem)}</span>
              </div>
            </div>

            {/* Débito / A Abater */}
            <div className="border rounded p-2.5 space-y-1 bg-slate-50">
              <div className="font-bold text-slate-900 uppercase text-[11px] border-b pb-1">
                Valores a Abater (−)
              </div>
              <div className="flex justify-between py-0.5">
                <span>Total de diárias apuradas:</span>
                <span className="font-mono font-bold">{formatarMoeda(acerto.total_diarias)}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>Despesas operacionais e manutenção:</span>
                <span className="font-mono font-bold">{formatarMoeda(acerto.total_despesas)}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>Combustível pago pelo motorista:</span>
                <span className="font-mono font-bold">
                  {formatarMoeda(acerto.combustivel_motorista)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-t font-extrabold text-slate-900">
                <span>Total a Abater:</span>
                <span className="font-mono">{formatarMoeda(acerto.total_a_abater)}</span>
              </div>
            </div>
          </div>

          {/* Resultado Final Destacado */}
          <div className="p-3 rounded-lg border-2 border-slate-900 flex items-center justify-between text-xs mt-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Resultado Final da Prestação de Contas
              </span>
              <span className="text-xl font-black font-mono">
                {acerto.resultado_texto} ({formatarMoeda(acerto.resultado)})
              </span>
            </div>
            <div className="text-right text-[11px] text-slate-600">
              Calculado pelo sistema · Decimais exatos
            </div>
          </div>
        </div>

        {/* 4. BLOCO NOVO: HORÁRIOS DE CARGA E DESCARGA DAS VIAGENS */}
        <div className="py-3 border-b space-y-2">
          <div className="text-xs uppercase font-extrabold tracking-wider text-slate-700 bg-slate-100 p-1.5 rounded">
            Horários Operacionais de Carga e Descarga (Diferencial sem Telemetria)
          </div>

          <table className="w-full text-[11px] text-left border">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-1.5">NF-e</th>
                <th className="p-1.5">Produto Transportado</th>
                <th className="p-1.5">Chegada Base</th>
                <th className="p-1.5">Saída Base</th>
                <th className="p-1.5">Tempo Carga</th>
                <th className="p-1.5">Chegada Destino</th>
                <th className="p-1.5">Fim Descarga</th>
                <th className="p-1.5">Tempo Descarga</th>
              </tr>
            </thead>
            <tbody className="divide-y font-mono">
              {viagensPeriodo.map((v) => {
                const tempos = calcularTemposViagem(v, cavalo)
                return (
                  <tr key={v.id}>
                    <td className="p-1.5 font-bold">{v.numero_nf}</td>
                    <td className="p-1.5 font-sans">{v.produto}</td>
                    <td className="p-1.5">
                      {v.chegada_base_carregar
                        ? new Date(v.chegada_base_carregar).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="p-1.5">
                      {v.saida_base_carregado
                        ? new Date(v.saida_base_carregado).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="p-1.5 font-bold">{tempos.tempo_carga_texto || '—'}</td>
                    <td className="p-1.5">
                      {v.chegada_destino_descarregar
                        ? new Date(v.chegada_destino_descarregar).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="p-1.5">
                      {v.termino_descarregamento
                        ? new Date(v.termino_descarregamento).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="p-1.5 font-bold">{tempos.tempo_descarga_texto || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* 5. BLOCO NOVO: CHECKLIST DE ENTRADA E SAÍDA */}
        <div className="py-3 border-b space-y-2">
          <div className="text-xs uppercase font-extrabold tracking-wider text-slate-700 bg-slate-100 p-1.5 rounded">
            Checklist de Saída e Entrada do Conjunto (Rastreio de Responsabilidade)
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            {checklistsPeriodo.map((chk) => (
              <div key={chk.id} className="p-2 border rounded bg-slate-50/50 space-y-1">
                <div className="font-bold uppercase text-[11px] text-slate-800 flex justify-between">
                  <span>Checklist de {chk.tipo}</span>
                  <span className="font-mono text-slate-500">
                    {new Date(chk.data_hora).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600">
                  Responsável: <strong>{chk.motorista_nome}</strong>
                </div>
                <div className="space-y-0.5 pt-1">
                  {chk.itens.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-[10px]">
                      <span>{it.nome}:</span>
                      <span
                        className={
                          it.status === 'conforme'
                            ? 'text-emerald-700 font-bold'
                            : 'text-rose-700 font-bold'
                        }
                      >
                        {it.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Assinaturas Oficiais */}
        <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs">
          <div className="border-t border-slate-900 pt-1.5">
            <span className="font-bold block">{periodo.motorista_nome}</span>
            <span className="text-slate-500 text-[10px]">Motorista</span>
          </div>
          <div className="border-t border-slate-900 pt-1.5">
            <span className="font-bold block">Mariana Silva</span>
            <span className="text-slate-500 text-[10px]">Conferente Responsável</span>
          </div>
          <div className="border-t border-slate-900 pt-1.5">
            <span className="font-bold block">Carlos Eduardo</span>
            <span className="text-slate-500 text-[10px]">Gestor de Frota</span>
          </div>
        </div>
      </div>
    </div>
  )
}
