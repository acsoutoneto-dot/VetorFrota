import React, { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  AlertTriangle,
  ArrowRight,
  Filter,
  RotateCcw,
} from 'lucide-react'
import { usePeriodos } from '@/hooks/use-periodos'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { formatarKm } from '@/lib/calculos'
import { hojeLocal } from '@/lib/datas'

export default function Periodos() {
  const navigate = useNavigate()
  const { periodos, motoristas, veiculos, abrirPeriodo, reabrirPeriodo, podeReabrir, carregando, erro } =
    usePeriodos()

  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState<string>('todos')

  // Modal de abertura de novo período
  const [modalAberto, setModalAberto] = useState(false)
  const [motId, setMotId] = useState('')
  const [cavaloPlaca, setCavaloPlaca] = useState('')
  const [reboque01Placa, setReboque01Placa] = useState('')
  const [reboque02Placa, setReboque02Placa] = useState('')
  const [kmSaida, setKmSaida] = useState('')
  const [tanqueCheioSaida, setTanqueCheioSaida] = useState(true)
  const [saldoAnterior, setSaldoAnterior] = useState('')
  const [dataInicial, setDataInicial] = useState(hojeLocal())

  // Modal de reabertura (gestor)
  const [modalReabrir, setModalReabrir] = useState(false)
  const [periodoParaReabrir, setPeriodoParaReabrir] = useState<string | null>(null)
  const [motivoReabertura, setMotivoReabertura] = useState('')

  const cavalosDisponiveis = veiculos.filter((v) => v.tipo === 'cavalo' && v.ativo)
  const reboquesDisponiveis = veiculos.filter((v) => v.tipo === 'reboque' && v.ativo)
  const motoristasAtivos = motoristas.filter((m) => m.ativo)

  const periodosFiltrados = useMemo(() => {
    return periodos.filter((p) => {
      const matchBusca =
        busca === '' ||
        p.motorista_nome.toLowerCase().includes(busca.toLowerCase()) ||
        p.cavalo_placa.toLowerCase().includes(busca.toLowerCase()) ||
        p.prestacao_numero.toString().includes(busca)

      const matchStatus = filtroStatus === 'todos' || p.status === filtroStatus

      return matchBusca && matchStatus
    })
  }, [periodos, busca, filtroStatus])

  const [salvandoAbertura, setSalvandoAbertura] = useState(false)
  const [salvandoReabertura, setSalvandoReabertura] = useState(false)

  const handleAbrirPeriodo = async (e: React.FormEvent) => {
    e.preventDefault()
    const mot = motoristas.find((m) => m.id === motId)
    if (!mot) {
      toast.error('Selecione um motorista válido.')
      return
    }
    if (reboque01Placa && reboque01Placa === reboque02Placa) {
      toast.error('Semirreboque 1 e Semirreboque 2 não podem ser o mesmo veículo.')
      return
    }

    // Já aconteceu de o KM ir parar aqui e o acerto cobrar R$ 88 mil do motorista.
    if (Math.abs(Number(saldoAnterior) || 0) > 5000) {
      toast.error(
        'O valor que sobrou com o motorista passa de R$ 5.000. Confira se não é o KM. Se não sobrou nada, deixe vazio.',
      )
      return
    }
    setSalvandoAbertura(true)
    const res = await abrirPeriodo({
      motorista_id: mot.id,
      motorista_nome: mot.nome,
      cavalo_placa: cavaloPlaca,
      reboque01_placa: reboque01Placa || undefined,
      reboque02_placa: reboque02Placa || undefined,
      km_saida: Number(kmSaida),
      tanque_cheio_saida: tanqueCheioSaida,
      saldo_anterior: Number(saldoAnterior) || 0,
      data_inicial: dataInicial,
    })
    setSalvandoAbertura(false)

    if (!res.ok) {
      toast.error(res.erro || 'Não foi possível abrir o período.')
      return
    }

    toast.success('Novo Período de Viagens aberto com sucesso!')
    setModalAberto(false)
    if (res.periodoId) {
      navigate(`/periodo/${res.periodoId}`)
    }
  }

  const handleConfirmarReabertura = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!periodoParaReabrir) return

    setSalvandoReabertura(true)
    const res = await reabrirPeriodo(periodoParaReabrir, motivoReabertura)
    setSalvandoReabertura(false)
    if (!res.ok) {
      toast.error(res.erro || 'Erro ao reabrir período.')
      return
    }

    toast.success('Período reaberto com registro em auditoria.')
    setModalReabrir(false)
    setMotivoReabertura('')
    setPeriodoParaReabrir(null)
  }

  return (
    <div className="space-y-6">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Períodos de Viagens
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Acompanhamento das Prestações de Contas da saída à chegada na garagem.
          </p>
        </div>

        <Dialog open={modalAberto} onOpenChange={setModalAberto}>
          <DialogTrigger asChild>
            <Button className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-9">
              <Plus className="w-4 h-4 mr-1.5" />
              Abrir Período de Viagens
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">
                Abertura de Período de Viagens
              </DialogTitle>
              <DialogDescription className="text-xs">
                O conjunto é fixo durante todo o período. Uma prestação sequencial é gerada.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAbrirPeriodo} className="space-y-3 pt-2">
              <div className="space-y-1">
                <Label htmlFor="per-mot" className="text-xs">
                  Motorista
                </Label>
                <Select value={motId} onValueChange={setMotId} required>
                  <SelectTrigger id="per-mot" className="h-9 text-xs">
                    <SelectValue placeholder="Selecione o motorista..." />
                  </SelectTrigger>
                  <SelectContent>
                    {motoristasAtivos.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.nome}{m.telefone ? ` (${m.telefone})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="per-cavalo" className="text-xs">
                    Cavalo Mecânico *
                  </Label>
                  <Select value={cavaloPlaca} onValueChange={setCavaloPlaca} required>
                    <SelectTrigger id="per-cavalo" className="h-9 text-xs font-mono">
                      <SelectValue placeholder="Placa..." />
                    </SelectTrigger>
                    <SelectContent>
                      {cavalosDisponiveis.map((c) => (
                        <SelectItem key={c.placa} value={c.placa}>
                          {c.placa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="per-reb1" className="text-xs">
                    Semirreboque 1
                  </Label>
                  <Select value={reboque01Placa} onValueChange={setReboque01Placa}>
                    <SelectTrigger id="per-reb1" className="h-9 text-xs font-mono">
                      <SelectValue placeholder="Opcional..." />
                    </SelectTrigger>
                    <SelectContent>
                      {reboquesDisponiveis.map((r) => (
                        <SelectItem key={r.placa} value={r.placa}>
                          {r.placa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="per-reb2" className="text-xs">
                    Semirreboque 2
                  </Label>
                  <Select value={reboque02Placa} onValueChange={setReboque02Placa}>
                    <SelectTrigger id="per-reb2" className="h-9 text-xs font-mono">
                      <SelectValue placeholder="Opcional..." />
                    </SelectTrigger>
                    <SelectContent>
                      {reboquesDisponiveis.map((r) => (
                        <SelectItem key={r.placa} value={r.placa}>
                          {r.placa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="per-data" className="text-xs">
                  Data de Saída
                </Label>
                <Input
                  id="per-data"
                  type="date"
                  max={hojeLocal()}
                  value={dataInicial}
                  onChange={(e) => setDataInicial(e.target.value)}
                  required
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="per-km" className="text-xs">
                    KM de Saída (Odômetro)
                  </Label>
                  <Input
                    id="per-km"
                    type="number"
                    placeholder="100000"
                    value={kmSaida}
                    onChange={(e) => setKmSaida(e.target.value)}
                    required
                    className="h-9 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="per-saldo-ant" className="text-xs">
                    Dinheiro que já estava com o motorista (R$)
                  </Label>
                  <Input
                    id="per-saldo-ant"
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    value={saldoAnterior}
                    onChange={(e) => setSaldoAnterior(e.target.value)}
                    className="h-9 text-xs font-mono"
                  />
                </div>
              </div>

              <p className="text-xs text-slate-600">
                O KM de chegada é pedido só no fim, no botão Fechar Período. Se o motorista não
                tinha dinheiro da viagem anterior, deixe o segundo campo vazio.
              </p>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="per-tanque"
                  type="checkbox"
                  checked={tanqueCheioSaida}
                  onChange={(e) => setTanqueCheioSaida(e.target.checked)}
                  className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                />
                <Label htmlFor="per-tanque" className="text-xs cursor-pointer">
                  Tanque saiu 100% cheio da garagem
                </Label>
              </div>


              <DialogFooter className="pt-2">
                <Button
                  type="submit"
                  disabled={salvandoAbertura}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-9"
                >
                  {salvandoAbertura ? 'Abrindo…' : 'Confirmar Abertura do Período'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <Input
            placeholder="Buscar por motorista, placa ou Prestação Nº..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-9 text-xs border-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
          <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
            <button
              type="button"
              onClick={() => setFiltroStatus('todos')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filtroStatus === 'todos'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600'
              }`}
            >
              Todos ({periodos.length})
            </button>
            <button
              type="button"
              onClick={() => setFiltroStatus('aberto')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filtroStatus === 'aberto'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600'
              }`}
            >
              Abertos ({periodos.filter((p) => p.status === 'aberto').length})
            </button>
            <button
              type="button"
              onClick={() => setFiltroStatus('em_conferencia')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filtroStatus === 'em_conferencia'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600'
              }`}
            >
              Em Conferência ({periodos.filter((p) => p.status === 'em_conferencia').length})
            </button>
            <button
              type="button"
              onClick={() => setFiltroStatus('fechado')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filtroStatus === 'fechado'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600'
              }`}
            >
              Fechados ({periodos.filter((p) => p.status === 'fechado').length})
            </button>
          </div>
        </div>
      </div>

      {erro && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          Não foi possível carregar os períodos. Recarregue a página.
        </div>
      )}

      {carregando ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : periodosFiltrados.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center text-sm text-slate-500">
          Nenhum período de viagens ainda. Abra o primeiro período para começar.
        </div>
      ) : (
      <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600 border-b">
            <tr>
              <th className="py-3 px-4 font-bold">Prestação Nº</th>
              <th className="py-3 px-4 font-bold">Motorista</th>
              <th className="py-3 px-4 font-bold">Conjunto</th>
              <th className="py-3 px-4 font-bold">Período / Datas</th>
              <th className="py-3 px-4 font-bold">KM Saída / Chegada</th>
              <th className="py-3 px-4 font-bold">Status</th>
              <th className="py-3 px-4 font-bold text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {periodosFiltrados.map((periodo) => {
              const dataInicio = new Date(periodo.data_hora_inicial).toLocaleDateString('pt-BR')
              const dataFim = periodo.data_hora_final
                ? new Date(periodo.data_hora_final).toLocaleDateString('pt-BR')
                : 'Em curso'

              return (
                <tr key={periodo.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-black text-slate-900">
                    <Link
                      to={`/periodo/${periodo.id}`}
                      className="text-amber-700 hover:underline flex items-center gap-1"
                    >
                      #{periodo.prestacao_numero}
                    </Link>
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{periodo.motorista_nome}</div>
                    <div className="text-[11px] text-slate-500">
                      Saldo Ant: R$ {periodo.saldo_anterior.toFixed(2)}
                    </div>
                  </td>

                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                      {periodo.cavalo_placa}
                    </span>
                    {periodo.reboque01_placa && (
                      <span className="text-slate-500 ml-1 text-[11px]">
                        + {periodo.reboque01_placa}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-slate-600">
                    <div>
                      {dataInicio} até {dataFim}
                    </div>
                  </td>

                  <td className="py-3 px-4 font-mono">
                    <div className="text-slate-700">Saída: {formatarKm(periodo.km_saida)}</div>
                    {periodo.km_chegada && (
                      <div className="text-emerald-700 font-semibold">
                        Chegada: {formatarKm(periodo.km_chegada)}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    {periodo.status === 'aberto' && (
                      <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px]">
                        Aberto
                      </Badge>
                    )}
                    {periodo.status === 'em_conferencia' && (
                      <Badge className="bg-amber-100 text-amber-800 border-amber-300 text-[10px]">
                        Em Conferência
                      </Badge>
                    )}
                    {periodo.status === 'fechado' && (
                      <Badge
                        variant="outline"
                        className="text-slate-600 border-slate-300 text-[10px]"
                      >
                        Fechado
                      </Badge>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                      >
                        <Link to={`/periodo/${periodo.id}`}>
                          Ver Detalhes
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </Button>

                      {periodo.status === 'fechado' && podeReabrir && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] text-rose-700 border-rose-200 hover:bg-rose-50"
                          onClick={() => {
                            setPeriodoParaReabrir(periodo.id)
                            setModalReabrir(true)
                          }}
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Reabrir
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      )}

      {/* Modal de Reabertura com Motivo Obrigatório (Regra de Integridade) */}
      <Dialog open={modalReabrir} onOpenChange={setModalReabrir}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base text-rose-950 font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Reabrir Período Fechado
            </DialogTitle>
            <DialogDescription className="text-xs">
              Apenas o perfil Gestor pode reabrir um período já fechado. Uma entrada de auditoria
              será gerada com o motivo.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmarReabertura} className="space-y-3 pt-2">
            <div className="space-y-1">
              <Label htmlFor="motivo-reabertura" className="text-xs font-semibold">
                Motivo da Reabertura (Obrigatório)
              </Label>
              <Input
                id="motivo-reabertura"
                placeholder="Ex: Nota de combustível enviada com atraso pelo posto..."
                value={motivoReabertura}
                onChange={(e) => setMotivoReabertura(e.target.value)}
                required
                className="h-9 text-xs"
              />
            </div>

            <DialogFooter>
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
    </div>
  )
}
