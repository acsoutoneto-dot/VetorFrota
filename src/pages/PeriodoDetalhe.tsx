import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  FileText,
  Truck,
  Fuel,
  Droplet,
  Receipt,
  Calendar,
  Wallet,
  Disc,
  ClipboardCheck,
  ArrowLeft,
  CheckCircle2,
  Printer,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
import { usePeriodoDetalhe } from '@/hooks/use-periodos'
import { usePapel } from '@/hooks/use-papel'
import { useLancamentos } from '@/hooks/use-lancamentos'
import {
  calcularAnaliticoPeriodo,
  calcularTemposViagem,
  formatarMoeda,
  formatarNumeroBR,
  formatarKm,
} from '@/lib/calculos'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { LeituraIA } from '@/components/periodos/LeituraIA'
import { FormLancamentoDialog } from '@/components/periodos/FormLancamentoDialog'
import { ITENS_CHECKLIST } from '@/hooks/use-lancamentos'
import type { ItemChecklistPreenchido } from '@/types'
import { POSICOES_PNEU } from '@/lib/pneus'
import { dataBR, hojeLocal } from '@/lib/datas'
import { alertasDoPeriodo } from '@/lib/alertas'
import { BotaoComprovante } from '@/components/periodos/BotaoComprovante'

const ROTULO_SITUACAO = {
  a_conferir: 'A conferir',
  conferido: 'Conferido',
  cancelado: 'Cancelado',
} as const

export default function PeriodoDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const {
    carregando,
    erro,
    periodo,
    cavalo,
    viagens: viagensPeriodo,
    diesel: dieselPeriodo,
    arla: arlaPeriodo,
    despesas: despesasPeriodo,
    adiantamentos: adiantamentosPeriodo,
    diarias: diariasPeriodo,
    movimentacoesPneu: pneusPeriodo,
    checklists: checklistsPeriodo,
    acerto,
    podeReabrir,
    fecharPeriodo,
    reabrirPeriodo,
    recarregar,
  } = usePeriodoDetalhe(id)

  const { nome } = usePapel()

  // Estados do Modal de Fechamento de Período
  const [modalFecharAberto, setModalFecharAberto] = useState(false)
  const [kmChegada, setKmChegada] = useState('')
  const [tanqueCheioChegada, setTanqueCheioChegada] = useState(true)
  const [ressalvas, setRessalvas] = useState('')
  const [dataFinal, setDataFinal] = useState(hojeLocal())
  const [salvandoFechamento, setSalvandoFechamento] = useState(false)

  // Estados do Modal de Reabertura
  const [motivoReabertura, setMotivoReabertura] = useState('')
  const [modalReabrirAberto, setModalReabrirAberto] = useState(false)
  const [salvandoReabertura, setSalvandoReabertura] = useState(false)

  // Lançamento manual (tarefa 2): diesel, ARLA, despesa, adiantamento, diária, viagem, checklist, pneu
  const {
    criarDiesel,
    criarArla,
    criarDespesa,
    criarAdiantamento,
    criarDiarias,
    criarViagem,
    criarChecklist,
    criarMovimentacaoPneu,
  } = useLancamentos(
      {
        periodoId: id ?? '',
        empresaId: periodo?.empresa_id ?? '',
        cavaloPlaca: periodo?.cavalo_placa,
        nomeUsuario: nome ?? 'Usuário',
        motoristaNome: periodo?.motorista_nome,
      },
      recarregar,
    )

  // Recarga depois de lançar não desmonta a página: isso mantém a aba e as fichas da IA.
  if (carregando && periodo?.id !== id) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-72 rounded bg-slate-100 animate-pulse" />
        <div className="h-40 rounded-xl bg-slate-100 animate-pulse" />
      </div>
    )
  }

  if (erro) {
    return (
      <div className="p-8 text-center space-y-4">
        <h2 className="text-xl font-bold">Não foi possível carregar este período.</h2>
        <Button onClick={() => navigate('/periodos')}>Voltar para lista</Button>
      </div>
    )
  }

  if (!periodo || !acerto) {
    return (
      <div className="p-8 text-center space-y-4">
        <h2 className="text-xl font-bold">Período de viagens não encontrado.</h2>
        <Button onClick={() => navigate('/periodos')}>Voltar para lista</Button>
      </div>
    )
  }

  const analitico = calcularAnaliticoPeriodo({
    periodo,
    diesel: dieselPeriodo,
    veiculoCavalo: cavalo,
  })

  const handleFecharPeriodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (Number(kmChegada) <= periodo.km_saida) {
      toast.error('O KM de chegada precisa ser maior que o KM de saída.')
      return
    }
    setSalvandoFechamento(true)
    const res = await fecharPeriodo({
      km_chegada: Number(kmChegada),
      tanque_cheio_chegada: tanqueCheioChegada,
      ressalvas: ressalvas.trim() || undefined,
      data_final: dataFinal,
    })
    setSalvandoFechamento(false)
    if (!res.ok) {
      toast.error(res.erro || 'Não foi possível fechar o período.')
      return
    }
    toast.success('Período fechado! Diárias e acerto já entraram no livro de custos.')
    setModalFecharAberto(false)
  }

  const handleReabrirPeriodo = async (e: React.FormEvent) => {
    e.preventDefault()
    setSalvandoReabertura(true)
    const res = await reabrirPeriodo(motivoReabertura)
    setSalvandoReabertura(false)
    if (!res.ok) {
      toast.error(res.erro || 'Erro ao reabrir período.')
      return
    }
    toast.success('Período reaberto com registro em auditoria.')
    setModalReabrirAberto(false)
    setMotivoReabertura('')
  }

  const temRessalvas = (periodo.observacoes_cavalo ?? '').includes('Ressalvas no fechamento:')
  const periodoAberto = periodo.status === 'aberto'
  const hoje = hojeLocal()
  const pastaFoto = { empresaId: periodo.empresa_id, periodoId: periodo.id }
  const pendentes = [
    ...dieselPeriodo,
    ...arlaPeriodo,
    ...despesasPeriodo,
    ...adiantamentosPeriodo,
  ].filter((l) => l.situacao === 'a_conferir').length
  const alertas = alertasDoPeriodo({
    periodo,
    viagens: viagensPeriodo,
    diesel: dieselPeriodo,
    arla: arlaPeriodo,
    despesas: despesasPeriodo,
    pneus: pneusPeriodo,
  })
  // Placas do conjunto deste período — usado no lançamento de movimentação de pneu,
  // pra não deixar digitar placa de qualquer jeito (e pra não confundir reboque 1 com 2).
  const placasConjunto: { valor: string; rotulo: string }[] = [
    cavalo ? { valor: cavalo.placa, rotulo: `Cavalo Mecânico — ${cavalo.placa}` } : null,
    periodo.reboque01_placa
      ? { valor: periodo.reboque01_placa, rotulo: `Semirreboque 1 — ${periodo.reboque01_placa}` }
      : null,
    periodo.reboque02_placa
      ? { valor: periodo.reboque02_placa, rotulo: `Semirreboque 2 — ${periodo.reboque02_placa}` }
      : null,
  ].filter((x): x is { valor: string; rotulo: string } => x !== null)

  return (
    <div className="space-y-6">
      {/* Barra Superior de Ações do Período */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/periodos')}
            className="text-slate-600 hover:text-slate-950"
            aria-label="Voltar para a lista de períodos"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl font-black text-slate-900">
                Prestação Nº {periodo.prestacao_numero}
              </span>
              <Badge
                variant={
                  periodo.status === 'aberto'
                    ? 'default'
                    : periodo.status === 'em_conferencia'
                      ? 'secondary'
                      : 'outline'
                }
                className={
                  periodo.status === 'aberto'
                    ? 'bg-emerald-600'
                    : periodo.status === 'em_conferencia'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'border-slate-400'
                }
              >
                {periodo.status === 'aberto'
                  ? 'Aberto'
                  : periodo.status === 'em_conferencia'
                    ? 'Em Conferência'
                    : 'Fechado'}
              </Badge>
              {temRessalvas && (
                <Badge variant="destructive" className="text-[10px]">
                  Com Ressalvas
                </Badge>
              )}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
              <span>
                Motorista: <strong className="text-slate-800">{periodo.motorista_nome}</strong>
              </span>
              <span>•</span>
              <span className="font-mono font-bold text-slate-700">
                Cavalo: {periodo.cavalo_placa}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {periodoAberto && (
            <LeituraIA
              periodo={periodo}
              nomeUsuario={nome ?? 'Usuário'}
              jaLancados={{
                diesel: dieselPeriodo,
                arla: arlaPeriodo,
                despesa: despesasPeriodo,
                adiantamento: adiantamentosPeriodo,
                viagem: viagensPeriodo,
              }}
              aoLancar={recarregar}
            />
          )}
          <Button
            asChild
            size="sm"
            variant="outline"
            className="text-xs border-slate-300 font-semibold"
          >
            <Link to={`/relatorio-prestacao?id=${periodo.id}`}>
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              Ver Relatório Oficial / Imprimir PDF
            </Link>
          </Button>

          {periodo.status === 'aberto' && (
            <Dialog
              open={modalFecharAberto}
              onOpenChange={(open) => {
                setModalFecharAberto(open)
                if (open && !kmChegada) setKmChegada(String(periodo.km_saida))
              }}
            >
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Fechar Período (Retorno Garagem)
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-base font-bold">
                    Fechamento do Período de Viagens
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    Informe os dados de chegada para calcular a média analítica e enviar para
                    conferência final.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleFecharPeriodo} className="space-y-3 pt-2">
                  {pendentes > 0 && (
                    <p className="rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
                      {pendentes} lançamento{pendentes > 1 ? 's' : ''} ainda sem conferência.{' '}
                      <Link to="/conferencia" className="font-bold underline">
                        Confira antes
                      </Link>
                      : o que não foi conferido fica fora do acerto.
                    </p>
                  )}
                  <div className="space-y-1">
                    <Label htmlFor="data-cheg" className="text-xs font-semibold">
                      Data de Chegada
                    </Label>
                    <Input
                      id="data-cheg"
                      type="date"
                      max={hojeLocal()}
                      value={dataFinal}
                      onChange={(e) => setDataFinal(e.target.value)}
                      required
                      className="h-9 text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="km-cheg" className="text-xs font-semibold">
                      KM de Chegada (Odômetro)
                    </Label>
                    <Input
                      id="km-cheg"
                      type="number"
                      value={kmChegada}
                      onChange={(e) => setKmChegada(e.target.value)}
                      required
                      className="h-9 text-xs font-mono"
                    />
                    <div className="text-[11px] text-slate-500">
                      KM Saída gravado: {formatarKm(periodo.km_saida)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      id="tanque-cheg"
                      type="checkbox"
                      checked={tanqueCheioChegada}
                      onChange={(e) => setTanqueCheioChegada(e.target.checked)}
                      className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                    />
                    <Label htmlFor="tanque-cheg" className="text-xs cursor-pointer">
                      Tanque voltou 100% cheio (habilita rótulo "Média geral exata")
                    </Label>
                  </div>

                  <div className="space-y-1 pt-1">
                    <Label htmlFor="ressalva-fech" className="text-xs font-semibold">
                      Ressalvas ou Pendências (Opcional)
                    </Label>
                    <Input
                      id="ressalva-fech"
                      placeholder="Ex: Falta nota de estacionamento em Betim..."
                      value={ressalvas}
                      onChange={(e) => setRessalvas(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>

                  <DialogFooter className="pt-2">
                    <Button
                      type="submit"
                      disabled={salvandoFechamento || pendentes > 0}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                    >
                      {salvandoFechamento ? 'Fechando…' : 'Confirmar Fechamento'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}

          {periodo.status === 'fechado' && podeReabrir && (
            <Dialog open={modalReabrirAberto} onOpenChange={setModalReabrirAberto}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reabrir Período
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle className="text-base font-bold">Reabrir Período Fechado</DialogTitle>
                  <DialogDescription className="text-xs">
                    Esta ação fica registrada em auditoria. Informe o motivo.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleReabrirPeriodo} className="space-y-3 pt-2">
                  <div className="space-y-1">
                    <Label htmlFor="motivo-reab-detalhe" className="text-xs font-semibold">
                      Motivo da Reabertura
                    </Label>
                    <Input
                      id="motivo-reab-detalhe"
                      value={motivoReabertura}
                      onChange={(e) => setMotivoReabertura(e.target.value)}
                      placeholder="Ex: Faltou lançar um abastecimento de diesel"
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <DialogFooter className="pt-2">
                    <Button
                      type="submit"
                      disabled={salvandoReabertura}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
                    >
                      {salvandoReabertura ? 'Reabrindo…' : 'Confirmar Reabertura'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {alertas.length > 0 && (
        <section
          aria-label="Pontos para conferir"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <h2 className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Pontos para conferir ({alertas.length})
          </h2>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            {alertas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Cartão de Resumo Financeiro e Analítico */}
      <div className="grid lg:grid-cols-12 gap-4">
        {/* Bloco 7.1: Acerto Financeiro */}
        <Card className="lg:col-span-7 border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Acerto Financeiro</span>
              <span className="font-mono text-[11px] text-slate-400">
                Crédito: {formatarMoeda(acerto.credito_viagem)} − Abater:{' '}
                {formatarMoeda(acerto.total_a_abater)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 border">
              <div>
                <div className="text-[11px] text-slate-500 uppercase font-semibold">
                  Resultado do Acerto
                </div>
                <div
                  className={`text-2xl font-black font-mono ${
                    acerto.tipo_resultado === 'sobra_motorista'
                      ? 'text-emerald-600'
                      : acerto.tipo_resultado === 'empresa_paga'
                        ? 'text-rose-600'
                        : 'text-slate-600'
                  }`}
                >
                  {formatarMoeda(acerto.resultado)}
                </div>
              </div>
              <div className="text-right">
                <Badge
                  className={`text-xs px-2.5 py-1 ${
                    acerto.tipo_resultado === 'sobra_motorista'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : acerto.tipo_resultado === 'empresa_paga'
                        ? 'bg-rose-100 text-rose-800 border-rose-300 font-bold'
                        : 'bg-slate-100 text-slate-800 border-slate-300'
                  }`}
                >
                  {acerto.resultado_texto}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2 bg-slate-50/60 rounded border">
                <span className="text-slate-400 text-[10px] block">Saldo Anterior</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatarMoeda(acerto.saldo_anterior)}
                </span>
              </div>
              <div className="p-2 bg-slate-50/60 rounded border">
                <span className="text-slate-400 text-[10px] block">Adiantamentos</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatarMoeda(acerto.soma_adiantamentos)}
                </span>
              </div>
              <div className="p-2 bg-slate-50/60 rounded border">
                <span className="text-slate-400 text-[10px] block">Total Diárias</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatarMoeda(acerto.total_diarias)}
                </span>
              </div>
              <div className="p-2 bg-slate-50/60 rounded border">
                <span className="text-slate-400 text-[10px] block">Total Despesas</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatarMoeda(acerto.total_despesas)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bloco 7.2: Dados Analíticos */}
        <Card className="lg:col-span-5 border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dados Analíticos da Viagem
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border">
              <div>
                <div className="text-[11px] text-slate-500 uppercase font-semibold">
                  {analitico.rotulo_media}
                </div>
                <div className="text-2xl font-black font-mono text-slate-900">
                  {analitico.media_kml > 0 ? formatarNumeroBR(analitico.media_kml) : '—'}{' '}
                  <span className="text-sm font-normal text-slate-500">km/L</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold text-slate-700 block">
                  {cavalo?.media_referencia_kml
                    ? `Ref: ${formatarNumeroBR(cavalo.media_referencia_kml)} km/L`
                    : 'Sem referência cadastrada'}
                </span>
                {analitico.variacao_referencia_percentual !== undefined && (
                  <span
                    className={`text-[11px] font-bold ${
                      analitico.dentro_da_referencia ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {analitico.variacao_referencia_percentual > 0 ? '+' : ''}
                    {analitico.variacao_referencia_percentual}% da meta
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-slate-50/60 rounded border">
                <span className="text-slate-400 text-[10px] block">Distância Percorrida</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatarKm(analitico.distancia_percorrida)}
                </span>
              </div>
              <div className="p-2 bg-slate-50/60 rounded border">
                <span className="text-slate-400 text-[10px] block">Diesel S10 Total</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatarNumeroBR(analitico.total_diesel_litros, 2)} L
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Abas Detalhadas com Todos os Lançamentos e Provas */}
      <Tabs defaultValue="viagens" className="space-y-4">
        <TabsList className="bg-slate-200/80 p-1 flex flex-wrap h-auto gap-1">
          <TabsTrigger value="viagens" className="text-xs font-semibold">
            <Truck className="w-3.5 h-3.5 mr-1" />
            Viagens ({viagensPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="diesel" className="text-xs font-semibold">
            <Fuel className="w-3.5 h-3.5 mr-1" />
            Diesel ({dieselPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="arla" className="text-xs font-semibold">
            <Droplet className="w-3.5 h-3.5 mr-1" />
            ARLA 32 ({arlaPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="despesas" className="text-xs font-semibold">
            <Receipt className="w-3.5 h-3.5 mr-1" />
            Despesas ({despesasPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="diarias" className="text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5 mr-1" />
            Diárias ({diariasPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="adiantamentos" className="text-xs font-semibold">
            <Wallet className="w-3.5 h-3.5 mr-1" />
            Adiantamentos ({adiantamentosPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="pneus" className="text-xs font-semibold">
            <Disc className="w-3.5 h-3.5 mr-1" />
            Pneus ({pneusPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="checklist" className="text-xs font-semibold">
            <ClipboardCheck className="w-3.5 h-3.5 mr-1" />
            Checklist ({checklistsPeriodo.length})
          </TabsTrigger>
          <TabsTrigger value="observacoes" className="text-xs font-semibold">
            <FileText className="w-3.5 h-3.5 mr-1" />
            Observações
          </TabsTrigger>
        </TabsList>

        {/* 1. VIAGENS COM HORÁRIOS DE CARGA E DESCARGA */}
        <TabsContent value="viagens" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                lerFoto
                tituloBotao="Lançar Viagem (NF-e)"
                tituloModal="Lançar Viagem / Nota Fiscal"
                descricao="O valor da carga é só para registro — ele nunca entra no acerto financeiro do motorista."
                corBotao="bg-slate-900 hover:bg-slate-800 text-white"
                mensagemSucesso="Viagem lançada! Vai para a fila de conferência."
                campos={[
                  { id: 'data', label: 'Data', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  { id: 'numero_nf', label: 'Número da NF-e', obrigatorio: true },
                  { id: 'empresa_remetente', label: 'Empresa Remetente', obrigatorio: true },
                  { id: 'empresa_destinataria', label: 'Empresa Destinatária', obrigatorio: true },
                  { id: 'produto', label: 'Produto Transportado', obrigatorio: true },
                  { id: 'quantidade', label: 'Quantidade', tipo: 'numero', passo: '1', obrigatorio: true },
                  { id: 'unidade', label: 'Unidade (ex: L, kg, ton)', valorInicial: 'L' },
                  { id: 'valor_unitario', label: 'Valor Unitário (R$)', tipo: 'numero', obrigatorio: true },
                  { id: 'valor_total_produto', label: 'Valor Total do Produto (R$)', tipo: 'numero', obrigatorio: true },
                  { id: 'chegada_base_carregar', label: 'Chegada na Base para Carregar', tipo: 'data_hora' },
                  { id: 'saida_base_carregado', label: 'Saída da Base Carregado', tipo: 'data_hora' },
                  { id: 'chegada_destino_descarregar', label: 'Chegada no Destino', tipo: 'data_hora' },
                  { id: 'termino_descarregamento', label: 'Término da Descarga', tipo: 'data_hora' },
                  { id: 'chave_acesso_nfe', label: 'Chave da NF-e (44 números, opcional)' },
                  { id: 'foto_comprovante', label: 'Foto da nota (ou PDF)', tipo: 'foto' },
                ]}
                onSalvar={(v) =>
                  criarViagem({
                    data: v.data,
                    numero_nf: v.numero_nf,
                    empresa_remetente: v.empresa_remetente,
                    empresa_destinataria: v.empresa_destinataria,
                    produto: v.produto,
                    quantidade: Number(v.quantidade) || 0,
                    unidade: v.unidade || 'L',
                    valor_unitario: Number(v.valor_unitario) || 0,
                    valor_total_produto: Number(v.valor_total_produto) || 0,
                    chegada_base_carregar: v.chegada_base_carregar || undefined,
                    saida_base_carregado: v.saida_base_carregado || undefined,
                    chegada_destino_descarregar: v.chegada_destino_descarregar || undefined,
                    termino_descarregamento: v.termino_descarregamento || undefined,
                    chave_acesso_nfe: v.chave_acesso_nfe?.replace(/\D/g, '') || undefined,
                    foto_comprovante: v.foto_comprovante || undefined,
                  })
                }
              />
            </div>
          )}
          {viagensPeriodo.map((v) => {
            const tempos = calcularTemposViagem(v, cavalo)
            return (
              <Card key={v.id} className="border-slate-200">
                <CardHeader className="p-4 pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                        NF-e {v.numero_nf}
                      </span>
                      <CardTitle className="text-sm font-bold text-slate-900 mt-1">
                        {v.produto} — {formatarNumeroBR(v.quantidade, 0)} {v.unidade}
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500">
                        {v.empresa_remetente} → {v.empresa_destinataria}
                      </CardDescription>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-400">Valor da Nota do Produto:</div>
                      <div className="font-mono font-bold text-sm text-slate-900">
                        {formatarMoeda(v.valor_total_produto)}
                      </div>
                      <div className="text-[10px] text-slate-400 italic">
                        (Valor da carga — NUNCA entra no acerto)
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-3 text-xs">
                  {/* Horários de carga e descarga */}
                  <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    {/* Carga */}
                    <div
                      className={`p-2.5 rounded-lg border ${
                        tempos.carga_acima_do_limite
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between">
                        <span>Carregamento na Base</span>
                        <Badge
                          variant={tempos.carga_acima_do_limite ? 'destructive' : 'outline'}
                          className="text-[10px]"
                        >
                          {!v.chegada_base_carregar
                            ? 'Sem horário'
                            : tempos.carga_acima_do_limite
                              ? 'Excedeu Limite'
                              : 'No Prazo'}
                        </Badge>
                      </div>
                      <div className="mt-1 space-y-0.5 text-[11px]">
                        <div>
                          Chegada:{' '}
                          {v.chegada_base_carregar
                            ? new Date(v.chegada_base_carregar).toLocaleString('pt-BR')
                            : '—'}
                        </div>
                        <div>
                          Saída:{' '}
                          {v.saida_base_carregado
                            ? new Date(v.saida_base_carregado).toLocaleString('pt-BR')
                            : '—'}
                        </div>
                        <div className="font-mono font-bold pt-1">
                          Tempo total: {tempos.tempo_carga_texto || '—'} (Limite:{' '}
                          {cavalo?.limite_tempo_carga_horas}h)
                        </div>
                      </div>
                    </div>

                    {/* Descarga */}
                    <div
                      className={`p-2.5 rounded-lg border ${
                        tempos.descarga_acima_do_limite
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between">
                        <span>Descarregamento no Destino</span>
                        <Badge
                          variant={tempos.descarga_acima_do_limite ? 'destructive' : 'outline'}
                          className="text-[10px]"
                        >
                          {!v.chegada_destino_descarregar
                            ? 'Sem horário'
                            : tempos.descarga_acima_do_limite
                              ? 'Excedeu Limite'
                              : 'No Prazo'}
                        </Badge>
                      </div>
                      <div className="mt-1 space-y-0.5 text-[11px]">
                        <div>
                          Chegada:{' '}
                          {v.chegada_destino_descarregar
                            ? new Date(v.chegada_destino_descarregar).toLocaleString('pt-BR')
                            : '—'}
                        </div>
                        <div>
                          Término:{' '}
                          {v.termino_descarregamento
                            ? new Date(v.termino_descarregamento).toLocaleString('pt-BR')
                            : '—'}
                        </div>
                        <div className="font-mono font-bold pt-1">
                          Tempo total: {tempos.tempo_descarga_texto || '—'} (Limite:{' '}
                          {cavalo?.limite_tempo_descarga_horas}h)
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </TabsContent>

        {/* 2. DIESEL */}
        <TabsContent value="diesel" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                lerFoto
                tituloBotao="Lançar Diesel"
                tituloModal="Lançar Abastecimento de Diesel"
                corBotao="bg-amber-500 hover:bg-amber-600 text-slate-950"
                mensagemSucesso="Diesel lançado! Vai para a fila de conferência."
                campos={[
                  { id: 'data', label: 'Data', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  { id: 'posto_nome', label: 'Posto / Cidade', obrigatorio: true },
                  { id: 'km', label: 'KM do Odômetro', tipo: 'numero', passo: '1', obrigatorio: true },
                  { id: 'litros', label: 'Litros', tipo: 'numero', obrigatorio: true },
                  { id: 'preco_litro', label: 'Preço por Litro (R$)', tipo: 'numero', obrigatorio: true },
                  { id: 'valor_total', label: 'Valor Total (R$)', tipo: 'numero', obrigatorio: true },
                  {
                    id: 'pago_por',
                    label: 'Pago Por',
                    tipo: 'select',
                    obrigatorio: true,
                    valorInicial: 'empresa',
                    opcoes: [
                      { valor: 'empresa', rotulo: 'Empresa' },
                      { valor: 'motorista', rotulo: 'Motorista (abate no acerto)' },
                    ],
                  },
                  { id: 'tanque_cheio', label: 'Encheu o tanque', tipo: 'checkbox' },
                  { id: 'foto_comprovante', label: 'Foto do comprovante (ou PDF)', tipo: 'foto' },
                ]}
                onSalvar={(v) =>
                  criarDiesel({
                    data: v.data,
                    posto_nome: v.posto_nome,
                    km: Number(v.km) || 0,
                    litros: Number(v.litros) || 0,
                    preco_litro: Number(v.preco_litro) || 0,
                    valor_total: Number(v.valor_total) || 0,
                    tanque_cheio: v.tanque_cheio === 'true',
                    pago_por: (v.pago_por as 'empresa' | 'motorista') || 'empresa',
                    foto_comprovante: v.foto_comprovante || undefined,
                  })
                }
              />
            </div>
          )}
          <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Posto / Cidade</th>
                  <th className="py-2.5 px-3">KM</th>
                  <th className="py-2.5 px-3">Litros</th>
                  <th className="py-2.5 px-3">Preço/L</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Pago Por</th>
                  <th className="py-2.5 px-3">Situação</th>
                  <th className="py-2.5 px-3">Comprovante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {dieselPeriodo.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 text-slate-700">{dataBR(d.data)}</td>
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">
                      {d.posto_nome}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{formatarKm(d.km)}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {formatarNumeroBR(d.litros, 2)} L
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{formatarMoeda(d.preco_litro)}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {formatarMoeda(d.valor_total)}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      {d.pago_por === 'empresa' ? (
                        <span className="text-slate-600">Empresa</span>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">
                          Motorista (Acerto)
                        </Badge>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <Badge
                        variant={d.situacao === 'conferido' ? 'outline' : 'secondary'}
                        className={
                          d.situacao === 'conferido'
                            ? 'text-emerald-700 border-emerald-300'
                            : 'bg-amber-100 text-amber-800'
                        }
                      >
                        {ROTULO_SITUACAO[d.situacao]}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <BotaoComprovante caminho={d.foto_comprovante} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 3. ARLA 32 */}
        <TabsContent value="arla" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                lerFoto
                tituloBotao="Lançar ARLA"
                tituloModal="Lançar Abastecimento de ARLA 32"
                corBotao="bg-cyan-600 hover:bg-cyan-700 text-white"
                mensagemSucesso="ARLA lançado! Vai para a fila de conferência."
                campos={[
                  { id: 'data', label: 'Data', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  { id: 'posto_nome', label: 'Posto', obrigatorio: true },
                  { id: 'km', label: 'KM do Odômetro', tipo: 'numero', passo: '1' },
                  { id: 'litros', label: 'Litros', tipo: 'numero', obrigatorio: true },
                  { id: 'preco_litro', label: 'Preço por Litro (R$)', tipo: 'numero', obrigatorio: true },
                  { id: 'valor_total', label: 'Valor Total (R$)', tipo: 'numero', obrigatorio: true },
                  {
                    id: 'pago_por',
                    label: 'Pago Por',
                    tipo: 'select',
                    obrigatorio: true,
                    valorInicial: 'empresa',
                    opcoes: [
                      { valor: 'empresa', rotulo: 'Empresa' },
                      { valor: 'motorista', rotulo: 'Motorista (abate no acerto)' },
                    ],
                  },
                  { id: 'foto_comprovante', label: 'Foto do comprovante (ou PDF)', tipo: 'foto' },
                ]}
                onSalvar={(v) =>
                  criarArla({
                    data: v.data,
                    posto_nome: v.posto_nome,
                    km: Number(v.km) || 0,
                    litros: Number(v.litros) || 0,
                    preco_litro: Number(v.preco_litro) || 0,
                    valor_total: Number(v.valor_total) || 0,
                    pago_por: (v.pago_por as 'empresa' | 'motorista') || 'empresa',
                    foto_comprovante: v.foto_comprovante || undefined,
                  })
                }
              />
            </div>
          )}
          <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Posto</th>
                  <th className="py-2.5 px-3">KM</th>
                  <th className="py-2.5 px-3">Litros ARLA (Não soma no diesel)</th>
                  <th className="py-2.5 px-3">Valor Total</th>
                  <th className="py-2.5 px-3">Pago Por</th>
                  <th className="py-2.5 px-3">Situação</th>
                  <th className="py-2.5 px-3">Comprovante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {arlaPeriodo.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 px-3 text-slate-700">{dataBR(a.data)}</td>
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">
                      {a.posto_nome}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{formatarKm(a.km)}</td>
                    <td className="py-2.5 px-3 font-bold text-cyan-700">
                      {formatarNumeroBR(a.litros, 2)} L
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {formatarMoeda(a.valor_total)}
                    </td>
                    <td className="py-2.5 px-3 font-sans">{a.pago_por}</td>
                    <td className="py-2.5 px-3 font-sans">
                      <Badge
                        variant="outline"
                        className={
                          a.situacao === 'conferido'
                            ? 'text-emerald-700 border-emerald-300'
                            : 'bg-amber-100 text-amber-800'
                        }
                      >
                        {ROTULO_SITUACAO[a.situacao]}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <BotaoComprovante caminho={a.foto_comprovante} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 4. DESPESAS */}
        <TabsContent value="despesas" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                lerFoto
                tituloBotao="Lançar Despesa"
                tituloModal="Lançar Despesa / Manutenção"
                corBotao="bg-cyan-600 hover:bg-cyan-700 text-white"
                mensagemSucesso="Despesa lançada! Vai para a fila de conferência."
                campos={[
                  { id: 'data', label: 'Data', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  {
                    id: 'categoria',
                    label: 'Categoria',
                    tipo: 'select',
                    obrigatorio: true,
                    opcoes: [
                      { valor: 'Estacionamento', rotulo: 'Estacionamento' },
                      { valor: 'Pedágio', rotulo: 'Pedágio' },
                      { valor: 'Borracharia', rotulo: 'Borracharia' },
                      { valor: 'Pesagem', rotulo: 'Pesagem' },
                      { valor: 'Alimentação', rotulo: 'Alimentação' },
                      { valor: 'Lavagem', rotulo: 'Lavagem' },
                      { valor: 'Manutenção', rotulo: 'Manutenção' },
                      { valor: 'Documentos e taxas', rotulo: 'Documentos e taxas' },
                      { valor: 'Multa', rotulo: 'Multa' },
                      { valor: 'Outros', rotulo: 'Outros' },
                    ],
                  },
                  {
                    id: 'descricao',
                    label: 'Descrição',
                    obrigatorio: true,
                    placeholder: 'Ex.: Posto Paraná (BA)',
                  },
                  { id: 'valor', label: 'Valor (R$)', tipo: 'numero', obrigatorio: true },
                  { id: 'foto_comprovante', label: 'Foto do comprovante (ou PDF)', tipo: 'foto' },
                ]}
                onSalvar={(v) =>
                  criarDespesa({
                    data: v.data,
                    categoria: v.categoria,
                    descricao: v.descricao,
                    valor: Number(v.valor) || 0,
                    foto_comprovante: v.foto_comprovante || undefined,
                  })
                }
              />
            </div>
          )}
          <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3">Descrição</th>
                  <th className="py-2.5 px-3">Valor</th>
                  <th className="py-2.5 px-3">Origem</th>
                  <th className="py-2.5 px-3">Situação</th>
                  <th className="py-2.5 px-3">Comprovante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {despesasPeriodo.map((dp) => (
                  <tr key={dp.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 text-slate-700 font-mono">{dataBR(dp.data)}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{dp.categoria}</td>
                    <td className="py-2.5 px-3 text-slate-600">{dp.descricao}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {formatarMoeda(dp.valor)}
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-500">
                      {dp.origem === 'lido_ia_foto' ? 'Foto IA' : 'Digitado'}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant={dp.situacao === 'conferido' ? 'outline' : 'secondary'}
                        className={
                          dp.situacao === 'conferido'
                            ? 'text-emerald-700 border-emerald-300'
                            : 'bg-amber-100 text-amber-800'
                        }
                      >
                        {ROTULO_SITUACAO[dp.situacao]}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <BotaoComprovante caminho={dp.foto_comprovante} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 5. DIÁRIAS (Calendário dia a dia com valores gravados) */}
        <TabsContent value="diarias" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                tituloBotao="Lançar Diárias"
                tituloModal="Lançar Diárias"
                corBotao="bg-emerald-600 hover:bg-emerald-700 text-white"
                mensagemSucesso="Diárias lançadas."
                campos={[
                  { id: 'data', label: 'Do dia', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  { id: 'ate', label: 'Até o dia (deixe vazio para um dia só)', tipo: 'data' },
                  {
                    id: 'tipo',
                    label: 'Tipo do Dia',
                    tipo: 'select',
                    obrigatorio: true,
                    valorInicial: 'diaria',
                    opcoes: [
                      { valor: 'diaria', rotulo: 'Diária normal' },
                      { valor: 'folga', rotulo: 'Folga' },
                      { valor: 'aguardando', rotulo: 'Aguardando carga ou descarga' },
                    ],
                  },
                  {
                    id: 'valor',
                    label: 'Valor de cada dia (R$) — folga é 0',
                    tipo: 'numero',
                    obrigatorio: true,
                  },
                  { id: 'observacao', label: 'Observação / Rota' },
                ]}
                onSalvar={(v) =>
                  criarDiarias({
                    data: v.data,
                    ate: v.ate || undefined,
                    tipo: v.tipo,
                    valor: Number(v.valor) || 0,
                    observacao: v.observacao || undefined,
                  })
                }
              />
            </div>
          )}
          <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Tabela Aplicada</th>
                  <th className="py-2.5 px-3">Tipo do Dia</th>
                  <th className="py-2.5 px-3">Valor da Diária (Gravado no dia)</th>
                  <th className="py-2.5 px-3">Observação / Rota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {diariasPeriodo.map((d) => (
                  <tr key={d.data} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{dataBR(d.data)}</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {d.tabela_diaria_nome || 'Padrão'}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant="outline"
                        className="text-[10px] text-emerald-800 border-emerald-300 bg-emerald-50"
                      >
                        {d.tipo}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-black text-slate-900">
                      {formatarMoeda(d.valor)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{d.observacao || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 6. ADIANTAMENTOS */}
        <TabsContent value="adiantamentos" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                tituloBotao="Lançar Adiantamento"
                tituloModal="Lançar Adiantamento ao Motorista"
                corBotao="bg-emerald-600 hover:bg-emerald-700 text-white"
                mensagemSucesso="Adiantamento lançado! Vai para a fila de conferência."
                campos={[
                  { id: 'data', label: 'Data', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  {
                    id: 'tipo',
                    label: 'Tipo',
                    tipo: 'select',
                    obrigatorio: true,
                    opcoes: [
                      { valor: 'pix', rotulo: 'PIX' },
                      { valor: 'dinheiro', rotulo: 'Dinheiro' },
                      { valor: 'cartao', rotulo: 'Cartão' },
                    ],
                  },
                  { id: 'valor', label: 'Valor (R$)', tipo: 'numero', obrigatorio: true },
                  { id: 'foto_comprovante', label: 'Foto do comprovante (ou PDF)', tipo: 'foto' },
                ]}
                onSalvar={(v) =>
                  criarAdiantamento({
                    data: v.data,
                    tipo: v.tipo,
                    valor: Number(v.valor) || 0,
                    foto_comprovante: v.foto_comprovante || undefined,
                  })
                }
              />
            </div>
          )}
          <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Tipo (PIX / Dinheiro)</th>
                  <th className="py-2.5 px-3">Valor</th>
                  <th className="py-2.5 px-3">Lançado Por</th>
                  <th className="py-2.5 px-3">Situação</th>
                  <th className="py-2.5 px-3">Comprovante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adiantamentosPeriodo.map((ad) => (
                  <tr key={ad.id}>
                    <td className="py-2.5 px-3 font-mono text-slate-700">{dataBR(ad.data)}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{ad.tipo}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {formatarMoeda(ad.valor)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{ad.criado_por}</td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant="outline"
                        className={
                          ad.situacao === 'conferido'
                            ? 'text-emerald-700 border-emerald-300'
                            : 'bg-amber-100 text-amber-800'
                        }
                      >
                        {ROTULO_SITUACAO[ad.situacao]}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <BotaoComprovante caminho={ad.comprovante_url} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 7. PNEUS */}
        <TabsContent value="pneus" className="space-y-3">
          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                tituloBotao="Lançar Movimentação de Pneu"
                tituloModal="Lançar Movimentação de Pneu"
                corBotao="bg-slate-700 hover:bg-slate-800 text-white"
                mensagemSucesso="Movimentação de pneu lançada! Vai para a fila de conferência."
                campos={[
                  { id: 'data', label: 'Data', tipo: 'data', obrigatorio: true, valorInicial: hoje },
                  { id: 'numero_fogo', label: 'Número de Fogo do Pneu', obrigatorio: true },
                  {
                    id: 'motivo',
                    label: 'Motivo',
                    tipo: 'select',
                    obrigatorio: true,
                    opcoes: [
                      { valor: 'furo', rotulo: 'Furo' },
                      { valor: 'rodizio', rotulo: 'Rodízio' },
                      { valor: 'estouro', rotulo: 'Estouro' },
                      { valor: 'desgaste', rotulo: 'Desgaste' },
                      { valor: 'outro', rotulo: 'Outro' },
                    ],
                  },
                  {
                    id: 'placa_anterior',
                    label: 'Placa Anterior (de onde saiu — deixe em branco se não trocou de veículo)',
                    tipo: 'select',
                    opcoes: placasConjunto.map((p) => ({ valor: p.valor, rotulo: p.rotulo })),
                  },
                  {
                    id: 'posicao_anterior',
                    label: 'Posição Anterior (de onde saiu)',
                    tipo: 'select',
                    opcoes: POSICOES_PNEU.map((p) => ({ valor: p, rotulo: p })),
                  },
                  {
                    id: 'placa_atual',
                    label: 'Placa Atual (para onde foi)',
                    tipo: 'select',
                    obrigatorio: true,
                    valorInicial: cavalo?.placa ?? '',
                    opcoes: placasConjunto.map((p) => ({ valor: p.valor, rotulo: p.rotulo })),
                  },
                  {
                    id: 'posicao_atual',
                    label: 'Posição Atual (para onde foi)',
                    tipo: 'select',
                    obrigatorio: true,
                    opcoes: POSICOES_PNEU.map((p) => ({ valor: p, rotulo: p })),
                  },
                  { id: 'km_no_momento', label: 'KM no Momento', tipo: 'numero', passo: '1' },
                  { id: 'observacao', label: 'Observação' },
                  { id: 'foto_pneu_entra', label: 'Foto do pneu', tipo: 'foto' },
                ]}
                onSalvar={(v) =>
                  criarMovimentacaoPneu({
                    data: v.data,
                    numero_fogo: v.numero_fogo,
                    motivo: v.motivo as 'furo' | 'rodizio' | 'estouro' | 'desgaste' | 'outro',
                    posicao_anterior: v.posicao_anterior || undefined,
                    posicao_atual: v.posicao_atual || undefined,
                    placa_anterior: v.placa_anterior || undefined,
                    placa_atual: v.placa_atual || undefined,
                    km_no_momento: v.km_no_momento ? Number(v.km_no_momento) : undefined,
                    observacao: v.observacao || undefined,
                    foto_pneu_entra: v.foto_pneu_entra || undefined,
                  })
                }
              />
            </div>
          )}
          <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Número de Fogo</th>
                  <th className="py-2.5 px-3">Motivo</th>
                  <th className="py-2.5 px-3">Posição Anterior</th>
                  <th className="py-2.5 px-3">Posição Atual</th>
                  <th className="py-2.5 px-3">Cadastro Pré-existente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pneusPeriodo.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 px-3 font-mono text-slate-700">{p.data}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {p.numero_fogo}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{p.motivo}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {p.posicao_anterior} ({p.placa_anterior})
                    </td>
                    <td className="py-2.5 px-3 text-emerald-800 font-semibold">
                      {p.posicao_atual} ({p.placa_atual})
                    </td>
                    <td className="py-2.5 px-3">
                      {p.pneu_cadastrado ? (
                        <Badge variant="outline" className="text-emerald-700 border-emerald-300">
                          Cadastrado
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Não Cadastrado (Pendente)</Badge>
                      )}
                    </td>
                  </tr>
                ))}
                {pneusPeriodo.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-slate-400">
                      Nenhuma movimentação de pneu neste período.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 8. CHECKLIST (SAÍDA VS ENTRADA) */}
        <TabsContent value="checklist" className="space-y-4">
          <div className="text-xs text-slate-500">
            Comparação automática entre os checklists para rastreabilidade de responsabilidade entre
            motoristas.
          </div>

          {periodoAberto && (
            <div className="flex justify-end">
              <FormLancamentoDialog
                pastaFoto={pastaFoto}
                tituloBotao="Preencher Checklist"
                tituloModal="Checklist de Saída/Entrada"
                descricao="Desmarque o que NÃO estiver em ordem. No checklist de entrada, o sistema compara sozinho com o de saída e aponta o que mudou."
                corBotao="bg-slate-700 hover:bg-slate-800 text-white"
                mensagemSucesso="Checklist salvo!"
                campos={[
                  {
                    id: 'tipo',
                    label: 'Tipo',
                    tipo: 'select',
                    obrigatorio: true,
                    opcoes: [
                      { valor: 'saida', rotulo: 'Saída (início do período)' },
                      { valor: 'entrada', rotulo: 'Entrada (fim do período)' },
                    ],
                  },
                  ...ITENS_CHECKLIST.map((item) => ({
                    id: item.id,
                    label: item.label,
                    tipo: 'checkbox' as const,
                    valorInicial: 'true',
                  })),
                  { id: 'observacao', label: 'Observações gerais (opcional)' },
                ]}
                onSalvar={(v) => {
                  const itens: ItemChecklistPreenchido[] = ITENS_CHECKLIST.map((item) => ({
                    item_config_id: item.id,
                    nome: item.label,
                    status: v[item.id] === 'true' ? 'conforme' : 'desconforme',
                    tipo_veiculo: 'cavalo',
                  }))
                  if (v.observacao) {
                    itens.push({
                      item_config_id: 'observacao_geral',
                      nome: 'Observações gerais',
                      status: 'conforme',
                      observacao: v.observacao,
                      tipo_veiculo: 'cavalo',
                    })
                  }
                  return criarChecklist({ tipo: v.tipo as 'entrada' | 'saida', itens })
                }}
              />
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {checklistsPeriodo.map((chk) => (
              <Card key={chk.id} className="border-slate-200">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold text-slate-900 capitalize">
                      Checklist de {chk.tipo}
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {new Date(chk.data_hora).toLocaleDateString('pt-BR')}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    Motorista: {chk.motorista_nome} · Placa: {chk.veiculo_placa}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-2 text-xs">
                  {chk.divergencias_detectadas && (
                    <div className="p-2.5 rounded bg-amber-50 border border-amber-300 text-amber-900 space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Mudou entre a saída e a entrada:
                      </div>
                      {chk.divergencias_detectadas.map((div, idx) => (
                        <div key={idx} className="text-[11px] leading-tight">
                          Item: <strong>{div.item_nome}</strong> (Saída: {div.status_saida} com{' '}
                          {div.motorista_saida} → Entrada: {div.status_entrada} com{' '}
                          {div.motorista_entrada})
                          {div.observacao_entrada && (
                            <div className="text-slate-600 italic">"{div.observacao_entrada}"</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1 pt-1">
                    {chk.itens.map((it, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0"
                      >
                        <span className="text-slate-700">{it.nome}</span>
                        <Badge
                          variant={it.status === 'conforme' ? 'outline' : 'destructive'}
                          className="text-[10px]"
                        >
                          {it.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 9. OBSERVAÇÕES */}
        <TabsContent value="observacoes" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm font-bold text-slate-900">
                Observações dos Equipamentos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2 space-y-3 text-xs text-slate-700">
              <div className="p-3 bg-slate-50 rounded border">
                <span className="font-bold text-slate-900 block">
                  Observação do Cavalo ({periodo.cavalo_placa}):
                </span>
                <p className="mt-1 text-slate-600">
                  {periodo.observacoes_cavalo || 'Nenhuma observação registrada.'}
                </p>
              </div>

              {periodo.reboque01_placa && (
                <div className="p-3 bg-slate-50 rounded border">
                  <span className="font-bold text-slate-900 block">
                    Observação do Semirreboque 1 ({periodo.reboque01_placa}):
                  </span>
                  <p className="mt-1 text-slate-600">
                    {periodo.observacoes_reboque01 || 'Nenhuma observação registrada.'}
                  </p>
                </div>
              )}

              {periodo.reboque02_placa && (
                <div className="p-3 bg-slate-50 rounded border">
                  <span className="font-bold text-slate-900 block">
                    Observação do Semirreboque 2 ({periodo.reboque02_placa}):
                  </span>
                  <p className="mt-1 text-slate-600">
                    {periodo.observacoes_reboque02 || 'Nenhuma observação registrada.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
