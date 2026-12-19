import React, { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Truck,
  AlertTriangle,
  Clock,
  Fuel,
  CheckCircle2,
  FileSpreadsheet,
  TrendingUp,
  CircleAlert,
  ArrowRight,
  ShieldAlert,
  CameraOff,
  Disc,
  GitCompare,
  UserX,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import {
  calcularAcertoPeriodo,
  calcularAnaliticoPeriodo,
  calcularTemposViagem,
  formatarMoeda,
  formatarNumeroBR,
  formatarKm,
} from '@/lib/calculos'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default function Painel() {
  const navigate = useNavigate()
  const {
    periodos,
    viagens,
    diesel,
    arla,
    despesas,
    adiantamentos,
    diariasDias,
    veiculos,
    movimentacoesPneu,
    checklists,
    empresa,
    totalAConferir,
  } = useApp()

  // Períodos em aberto
  const periodosAbertos = useMemo(() => periodos.filter((p) => p.status === 'aberto'), [periodos])

  // Cálculos consolidados para cada período aberto
  const dadosPeriodosAbertos = useMemo(() => {
    return periodosAbertos.map((periodo) => {
      const adts = adiantamentos.filter((a) => a.periodo_id === periodo.id)
      const diars = diariasDias[periodo.id] || []
      const desps = despesas.filter((d) => d.periodo_id === periodo.id)
      const dsl = diesel.filter((d) => d.periodo_id === periodo.id)
      const arl = arla.filter((a) => a.periodo_id === periodo.id)
      const viags = viagens.filter((v) => v.periodo_id === periodo.id)

      const cavalo = veiculos.find((v) => v.placa === periodo.cavalo_placa)
      const acerto = calcularAcertoPeriodo({
        periodo,
        adiantamentos: adts,
        diarias: diars,
        despesas: desps,
        diesel: dsl,
        arla: arl,
      })

      const analitico = calcularAnaliticoPeriodo({
        periodo,
        diesel: dsl,
        veiculoCavalo: cavalo,
      })

      // Viagem em andamento (última viagem registrada)
      const viagemEmAndamento = viags[0]
      const temposViagem = viagemEmAndamento
        ? calcularTemposViagem(viagemEmAndamento, cavalo)
        : null

      // Dias fora da garagem
      const inicio = new Date(periodo.data_hora_inicial).getTime()
      const agora = Date.now()
      const diasFora = Math.max(1, Math.ceil((agora - inicio) / (1000 * 60 * 60 * 24)))

      // Contagem de lançamentos a conferir no período
      const aConferirCount =
        dsl.filter((d) => d.situacao === 'a_conferir').length +
        arl.filter((a) => a.situacao === 'a_conferir').length +
        desps.filter((d) => d.situacao === 'a_conferir').length +
        viags.filter((v) => v.situacao === 'a_conferir').length

      return {
        periodo,
        cavalo,
        acerto,
        analitico,
        viagemEmAndamento,
        temposViagem,
        diasFora,
        aConferirCount,
      }
    })
  }, [periodosAbertos, adiantamentos, diariasDias, despesas, diesel, arla, viagens, veiculos])

  // Total de Litros de Diesel do Mês — REGRA DE INTEGRIDADE:
  // acumulado só soma abastecimentos CONFERIDOS (nunca pendentes nem cancelados)
  const volumeTotalDieselMes = useMemo(() => {
    return diesel
      .filter((d) => d.situacao === 'conferido')
      .reduce((sum, d) => sum + Number(d.litros || 0), 0)
  }, [diesel])

  // 9. Destaques (faixa de alertas específicos solicitados na seção 9):
  // 1. Combustível pago pelo motorista (somente conferidos)
  const combustivelPagoMotorista = useMemo(() => {
    return diesel.filter((d) => d.pago_por === 'motorista' && d.situacao === 'conferido')
  }, [diesel])

  // 2. Lançamentos sem foto
  const lancamentosSemFoto = useMemo(() => {
    return despesas.filter((d) => !d.foto_comprovante && d.situacao !== 'cancelado')
  }, [despesas])

  // 3. Pneu não cadastrado
  const pneusNaoCadastrados = useMemo(() => {
    return movimentacoesPneu.filter((m) => !m.pneu_cadastrado && m.situacao !== 'cancelado')
  }, [movimentacoesPneu])

  // 4. Checklist com divergência entre saída e entrada
  const checklistsComDivergencia = useMemo(() => {
    return checklists.filter(
      (c) => c.divergencias_detectadas && c.divergencias_detectadas.length > 0,
    )
  }, [checklists])

  // 5. Motorista sem lançamento há mais de N dias
  const motoristasInativos = useMemo(() => {
    const limiteDias = empresa.dias_sem_lancamento_alerta || 3
    const agora = Date.now()
    return periodosAbertos.filter((p) => {
      const ultimaAtualizacao = new Date(p.atualizado_em).getTime()
      const diffDias = (agora - ultimaAtualizacao) / (1000 * 60 * 60 * 24)
      return diffDias > limiteDias
    })
  }, [periodosAbertos, empresa.dias_sem_lancamento_alerta])

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Painel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Painel Operacional do Gestor
            <span
              className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"
              title="Atualização em tempo real"
            />
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Acompanhamento em tempo real de frotas sem telemetria. Transalcool (Olinda/PE).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
            onClick={() => navigate('/periodos')}
          >
            <Truck className="w-3.5 h-3.5 mr-1.5" />
            Abrir Novo Período
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs border-slate-300"
            onClick={() => navigate('/conferencia')}
          >
            Fila de Conferência ({totalAConferir})
          </Button>
        </div>
      </div>

      {/* Métricas Rápidas no Topo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-slate-200">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-slate-500">
              Períodos Abertos
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono">
              {periodosAbertos.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Veículos atualmente na estrada</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-slate-500">
              Fila de Conferência
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-600">
              {totalAConferir}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Lançamentos aguardando revisão humana
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-slate-500">
              Diesel Acumulado
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900">
              {formatarNumeroBR(volumeTotalDieselMes, 0)} L
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Volume total conferido no piloto
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-slate-500">
              Alertas Ativos
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-rose-600">
              {combustivelPagoMotorista.length +
                lancamentosSemFoto.length +
                pneusNaoCadastrados.length +
                checklistsComDivergencia.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Divergências operacionais no radar
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SEÇÃO 9: FAIXA DE ALERTAS E DESTAQUES */}
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-amber-500" />
          Destaques Operacionais & Atenção Imediata (Seção 9)
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Card 1: Combustível pago pelo motorista */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              combustivelPagoMotorista.length > 0
                ? 'bg-rose-50/70 border-rose-300 text-rose-900'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <Fuel className="w-4 h-4 text-rose-600" />
              <Badge
                variant={combustivelPagoMotorista.length > 0 ? 'destructive' : 'outline'}
                className="text-[10px]"
              >
                {combustivelPagoMotorista.length}
              </Badge>
            </div>
            <div className="font-bold text-xs mt-2">Diesel pago p/ Motorista</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {combustivelPagoMotorista.length > 0
                ? 'Entra no acerto como despesa do motorista'
                : 'Nenhum lançamento no momento'}
            </div>
          </div>

          {/* Card 2: Lançamentos sem foto */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              lancamentosSemFoto.length > 0
                ? 'bg-amber-50/70 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <CameraOff className="w-4 h-4 text-amber-600" />
              <Badge
                variant={lancamentosSemFoto.length > 0 ? 'default' : 'outline'}
                className="text-[10px] bg-amber-500 text-slate-950"
              >
                {lancamentosSemFoto.length}
              </Badge>
            </div>
            <div className="font-bold text-xs mt-2">Lançamento sem Comprovante</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {lancamentosSemFoto.length > 0
                ? 'Despesa informada sem foto da nota'
                : 'Todas despesas com foto'}
            </div>
          </div>

          {/* Card 3: Pneu não cadastrado */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              pneusNaoCadastrados.length > 0
                ? 'bg-rose-50/70 border-rose-300 text-rose-900'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <Disc className="w-4 h-4 text-rose-600" />
              <Badge
                variant={pneusNaoCadastrados.length > 0 ? 'destructive' : 'outline'}
                className="text-[10px]"
              >
                {pneusNaoCadastrados.length}
              </Badge>
            </div>
            <div className="font-bold text-xs mt-2">Pneu Não Cadastrado</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {pneusNaoCadastrados.length > 0
                ? 'Fogo informado não existe no cadastro'
                : 'Todos pneus identificados'}
            </div>
          </div>

          {/* Card 4: Checklist com divergência saída x entrada */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              checklistsComDivergencia.length > 0
                ? 'bg-amber-50/70 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <GitCompare className="w-4 h-4 text-amber-600" />
              <Badge
                variant={checklistsComDivergencia.length > 0 ? 'default' : 'outline'}
                className="text-[10px] bg-amber-500 text-slate-950"
              >
                {checklistsComDivergencia.length}
              </Badge>
            </div>
            <div className="font-bold text-xs mt-2">Divergência Saída × Entrada</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {checklistsComDivergencia.length > 0
                ? 'Item sumido ou desconforme entre motoristas'
                : 'Checklists alinhados'}
            </div>
          </div>

          {/* Card 5: Motorista sem lançamento > N dias */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              motoristasInativos.length > 0
                ? 'bg-rose-50/70 border-rose-300 text-rose-900'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <UserX className="w-4 h-4 text-rose-600" />
              <Badge
                variant={motoristasInativos.length > 0 ? 'destructive' : 'outline'}
                className="text-[10px]"
              >
                {motoristasInativos.length}
              </Badge>
            </div>
            <div className="font-bold text-xs mt-2">
              Inatividade &gt; {empresa.dias_sem_lancamento_alerta} dias
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {motoristasInativos.length > 0
                ? 'Sem reporte recente pelo WhatsApp'
                : 'Todos motoristas ativos'}
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO PRINCIPAL: LISTA DE PERÍODOS ABERTOS COM ALERTAS EM TEMPO REAL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span>Períodos Abertos em Andamento ({periodosAbertos.length})</span>
            <span className="text-xs font-normal text-slate-500">
              — Atualizado com horários de carga/descarga em curso
            </span>
          </div>
          <Link
            to="/periodos"
            className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
          >
            Ver todos os períodos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {dadosPeriodosAbertos.map(
            ({
              periodo,
              cavalo,
              acerto,
              analitico,
              viagemEmAndamento,
              temposViagem,
              diasFora,
              aConferirCount,
            }) => (
              <Card
                key={periodo.id}
                className="border-slate-200 hover:border-slate-300 transition-all shadow-sm overflow-hidden"
              >
                <div className="bg-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-amber-400 text-sm">
                      Prestação Nº {periodo.prestacao_numero}
                    </span>
                    <span className="text-slate-400">|</span>
                    <span className="font-bold text-white text-sm">{periodo.motorista_nome}</span>
                    <Badge
                      variant="outline"
                      className="border-slate-700 text-slate-300 text-[10px]"
                    >
                      {diasFora} {diasFora === 1 ? 'dia fora' : 'dias fora'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded">
                      Cavalo: {periodo.cavalo_placa}
                    </span>
                    {periodo.reboque01_placa && (
                      <span className="font-mono text-slate-300 text-[11px]">
                        + {periodo.reboque01_placa}
                      </span>
                    )}
                    <Link
                      to={`/periodo/${periodo.id}`}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1 rounded text-xs transition-colors flex items-center gap-1"
                    >
                      Abrir Detalhe <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                <CardContent className="p-4 space-y-4 text-xs">
                  {/* Bloco 1: Viagem em andamento & Alerta de Carga/Descarga (DIFERENCIAL CHAVE) */}
                  {viagemEmAndamento ? (
                    <div className="p-3 rounded-lg border bg-slate-50/70 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-slate-700" />
                          Viagem em Curso: NF {viagemEmAndamento.numero_nf} —{' '}
                          {viagemEmAndamento.produto}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {viagemEmAndamento.empresa_remetente} →{' '}
                          {viagemEmAndamento.empresa_destinataria}
                        </div>
                      </div>

                      {/* Tempo de Carga e Tempo de Descarga com cálculo em tempo real */}
                      <div className="grid sm:grid-cols-2 gap-3 pt-1">
                        {/* Carga */}
                        <div
                          className={`p-2.5 rounded-md border flex items-center justify-between ${
                            temposViagem?.carga_acima_do_limite
                              ? 'bg-red-50 border-red-300 text-red-900 animate-pulse'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          }`}
                        >
                          <div>
                            <div className="text-[10px] uppercase font-bold tracking-wider">
                              Tempo de Carga na Base
                            </div>
                            <div className="font-bold text-sm font-mono mt-0.5">
                              {temposViagem?.tempo_carga_texto || 'Aguardando chegada'}
                            </div>
                            <div className="text-[10px] opacity-80">
                              Limite veículo: {cavalo?.limite_tempo_carga_horas || 3.5}h
                            </div>
                          </div>
                          <div>
                            {temposViagem?.carga_acima_do_limite ? (
                              <Badge variant="destructive" className="text-[10px] font-bold">
                                ACIMA DO LIMITE
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-emerald-100 text-emerald-800 border-emerald-300"
                              >
                                DENTRO DO ESPERADO
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Descarga */}
                        <div
                          className={`p-2.5 rounded-md border flex items-center justify-between ${
                            temposViagem?.descarga_acima_do_limite
                              ? 'bg-red-50 border-red-300 text-red-900 animate-pulse'
                              : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        >
                          <div>
                            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                              Tempo de Descarga no Destino
                            </div>
                            <div className="font-bold text-sm font-mono mt-0.5">
                              {temposViagem?.tempo_descarga_texto || 'Em trânsito para destino'}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              Limite veículo: {cavalo?.limite_tempo_descarga_horas || 4.0}h
                            </div>
                          </div>
                          <div>
                            {temposViagem?.descarga_acima_do_limite ? (
                              <Badge variant="destructive" className="text-[10px] font-bold">
                                ACIMA DO LIMITE
                              </Badge>
                            ) : (
                              <span className="text-[10px] text-slate-400">Em curso</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded border border-dashed text-slate-500 text-center">
                      Nenhuma viagem lançada ainda neste período.
                    </div>
                  )}

                  {/* Bloco 2: Resumo Financeiro Provisório e Média Provisória */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-3">
                    <div>
                      <div className="text-[11px] text-slate-500">Crédito de Viagem</div>
                      <div className="text-sm font-extrabold font-mono text-slate-900">
                        {formatarMoeda(acerto.credito_viagem)}
                      </div>
                      <div className="text-[10px] text-slate-400">Saldo ant. + adiantamentos</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-500">Total a Abater</div>
                      <div className="text-sm font-extrabold font-mono text-slate-900">
                        {formatarMoeda(acerto.total_a_abater)}
                      </div>
                      <div className="text-[10px] text-slate-400">Diárias + despesas motorista</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-500">Resultado Provisório</div>
                      <div
                        className={`text-sm font-extrabold font-mono ${
                          acerto.tipo_resultado === 'sobra_motorista'
                            ? 'text-emerald-600'
                            : acerto.tipo_resultado === 'empresa_paga'
                              ? 'text-rose-600'
                              : 'text-slate-600'
                        }`}
                      >
                        {formatarMoeda(acerto.resultado)}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-600 truncate">
                        {acerto.resultado_texto}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-500">Fila deste Período</div>
                      <div className="text-sm font-extrabold font-mono text-amber-600">
                        {aConferirCount} lançamentos
                      </div>
                      <div className="text-[10px] text-slate-400">A conferir por humano</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ),
          )}

          {periodosAbertos.length === 0 && (
            <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
              <Truck className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-700">
                Nenhum período de viagens aberto no momento.
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Todos os veículos estão no pátio ou os períodos já foram enviados para conferência.
              </p>
              <Button
                size="sm"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                onClick={() => navigate('/periodos')}
              >
                Abrir Novo Período de Viagens
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
