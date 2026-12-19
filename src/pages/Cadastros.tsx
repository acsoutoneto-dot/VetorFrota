import React, { useState } from 'react'
import {
  Building2,
  Users,
  Truck,
  Calendar,
  Tag,
  CircleDot,
  ClipboardList,
  Plus,
  Edit2,
  Check,
  Fuel,
  Info,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Checkbox } from '@/components/ui/checkbox'
import { formatarMoeda } from '@/lib/calculos'
import { toast } from 'sonner'

export default function Cadastros() {
  const {
    empresa,
    atualizarEmpresa,
    motoristas,
    adicionarMotorista,
    atualizarMotorista,
    veiculos,
    adicionarVeiculo,
    atualizarVeiculo,
    diariasTabela,
    adicionarDiariaTabela,
    categoriasDespesa,
    adicionarCategoriaDespesa,
    pneus,
    adicionarPneu,
    itensChecklistConfig,
    adicionarItemChecklistConfig,
    postos,
  } = useApp()

  // Estados dos Modais
  const [modalMotoristaAberto, setModalMotoristaAberto] = useState(false)
  const [novoMotNome, setNovoMotNome] = useState('')
  const [novoMotTel, setNovoMotTel] = useState('')

  const [modalVeiculoAberto, setModalVeiculoAberto] = useState(false)
  const [novoVeicTipo, setNovoVeicTipo] = useState<'cavalo' | 'reboque'>('cavalo')
  const [novoVeicPlaca, setNovoVeicPlaca] = useState('')
  const [novoVeicId, setNovoVeicId] = useState('')
  const [novoVeicMedia, setNovoVeicMedia] = useState('2.50')
  const [novoVeicTol, setNovoVeicTol] = useState('5.0')
  const [novoVeicLimCarga, setNovoVeicLimCarga] = useState('3.5')
  const [novoVeicLimDescarga, setNovoVeicLimDescarga] = useState('4.0')
  const [novoVeicSemTelemetria, setNovoVeicSemTelemetria] = useState(false)

  const [modalDiariaAberto, setModalDiariaAberto] = useState(false)
  const [novaDiariaNome, setNovaDiariaNome] = useState('')
  const [novaDiariaValor, setNovaDiariaValor] = useState('')

  const [modalPneuAberto, setModalPneuAberto] = useState(false)
  const [novoPneuFogo, setNovoPneuFogo] = useState('')
  const [novoPneuPosicao, setNovoPneuPosicao] = useState('')
  const [novoPneuPlaca, setNovoPneuPlaca] = useState('')

  const [modalItemChk, setModalItemChk] = useState(false)
  const [novoItemNome, setNovoItemNome] = useState('')
  const [novoItemTipo, setNovoItemTipo] = useState<'cavalo' | 'reboque'>('cavalo')
  const [novoItemFotoObrigatoria, setNovoItemFotoObrigatoria] = useState(false)

  const [novaCategoria, setNovaCategoria] = useState('')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Cadastros da Frota</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Parâmetros operacionais da Transalcool. Nenhum valor é fixo no código: tudo é editável
            pelo gestor.
          </p>
        </div>
        <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-300 w-fit">
          Empresa ID: {empresa.id}
        </Badge>
      </div>

      <Tabs defaultValue="veiculos" className="space-y-4">
        <TabsList className="bg-slate-200/80 p-1 flex flex-wrap h-auto gap-1">
          <TabsTrigger value="veiculos" className="text-xs font-semibold">
            <Truck className="w-3.5 h-3.5 mr-1.5" />
            Veículos ({veiculos.length})
          </TabsTrigger>
          <TabsTrigger value="motoristas" className="text-xs font-semibold">
            <Users className="w-3.5 h-3.5 mr-1.5" />
            Motoristas ({motoristas.length})
          </TabsTrigger>
          <TabsTrigger value="pneus" className="text-xs font-semibold">
            <CircleDot className="w-3.5 h-3.5 mr-1.5" />
            Pneus Cadastrados ({pneus.length})
          </TabsTrigger>
          <TabsTrigger value="checklist" className="text-xs font-semibold">
            <ClipboardList className="w-3.5 h-3.5 mr-1.5" />
            Itens de Checklist ({itensChecklistConfig.length})
          </TabsTrigger>
          <TabsTrigger value="diarias" className="text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5 mr-1.5" />
            Tabela de Diárias ({diariasTabela.length})
          </TabsTrigger>
          <TabsTrigger value="categorias" className="text-xs font-semibold">
            <Tag className="w-3.5 h-3.5 mr-1.5" />
            Categorias & Postos
          </TabsTrigger>
          <TabsTrigger value="empresa" className="text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5 mr-1.5" />
            Empresa
          </TabsTrigger>
        </TabsList>

        {/* 1. VEÍCULOS */}
        <TabsContent value="veiculos" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Cavalos mecânicos com média de referência e limites de carga/descarga para alerta em
              tempo real.
            </div>
            <Dialog open={modalVeiculoAberto} onOpenChange={setModalVeiculoAberto}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Novo Veículo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Cadastrar Veículo</DialogTitle>
                  <DialogDescription className="text-xs">
                    Adicione um cavalo mecânico ou tanque reboque.
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    adicionarVeiculo({
                      tipo: novoVeicTipo,
                      placa: novoVeicPlaca.toUpperCase().trim(),
                      identificacao: novoVeicId,
                      media_referencia_kml:
                        novoVeicTipo === 'cavalo' ? Number(novoVeicMedia) : undefined,
                      tolerancia_percentual:
                        novoVeicTipo === 'cavalo' ? Number(novoVeicTol) : undefined,
                      limite_tempo_carga_horas:
                        novoVeicTipo === 'cavalo' ? Number(novoVeicLimCarga) : undefined,
                      limite_tempo_descarga_horas:
                        novoVeicTipo === 'cavalo' ? Number(novoVeicLimDescarga) : undefined,
                      sem_telemetria: novoVeicTipo === 'cavalo' ? novoVeicSemTelemetria : undefined,
                      ativo: true,
                    })
                    toast.success('Veículo cadastrado com sucesso!')
                    setModalVeiculoAberto(false)
                    setNovoVeicPlaca('')
                    setNovoVeicId('')
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="veic-tipo" className="text-xs">
                        Tipo
                      </Label>
                      <Select
                        value={novoVeicTipo}
                        onValueChange={(v: 'cavalo' | 'reboque') => setNovoVeicTipo(v)}
                      >
                        <SelectTrigger id="veic-tipo" className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cavalo">Cavalo Mecânico</SelectItem>
                          <SelectItem value="reboque">Tanque / Reboque</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="veic-placa" className="text-xs">
                        Placa
                      </Label>
                      <Input
                        id="veic-placa"
                        placeholder="PEA-7A89"
                        value={novoVeicPlaca}
                        onChange={(e) => setNovoVeicPlaca(e.target.value)}
                        required
                        className="h-9 text-xs uppercase font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="veic-ident" className="text-xs">
                      Identificação / Frota
                    </Label>
                    <Input
                      id="veic-ident"
                      placeholder="Ex: Volvo FH 540 (Frota 105)"
                      value={novoVeicId}
                      onChange={(e) => setNovoVeicId(e.target.value)}
                      required
                      className="h-9 text-xs"
                    />
                  </div>

                  {novoVeicTipo === 'cavalo' && (
                    <div className="p-3 bg-slate-50 border rounded-lg space-y-3">
                      <div className="text-[11px] font-bold text-slate-700 uppercase">
                        Parâmetros de Telemetria Virtual
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label htmlFor="veic-media" className="text-[11px]">
                            Média Ref. (km/L)
                          </Label>
                          <Input
                            id="veic-media"
                            type="number"
                            step="0.01"
                            value={novoVeicMedia}
                            onChange={(e) => setNovoVeicMedia(e.target.value)}
                            className="h-8 text-xs font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="veic-tol" className="text-[11px]">
                            Tolerância (%)
                          </Label>
                          <Input
                            id="veic-tol"
                            type="number"
                            step="0.1"
                            value={novoVeicTol}
                            onChange={(e) => setNovoVeicTol(e.target.value)}
                            className="h-8 text-xs font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="veic-carga" className="text-[11px]">
                            Limite Carga (horas)
                          </Label>
                          <Input
                            id="veic-carga"
                            type="number"
                            step="0.5"
                            value={novoVeicLimCarga}
                            onChange={(e) => setNovoVeicLimCarga(e.target.value)}
                            className="h-8 text-xs font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="veic-descarga" className="text-[11px]">
                            Limite Descarga (horas)
                          </Label>
                          <Input
                            id="veic-descarga"
                            type="number"
                            step="0.5"
                            value={novoVeicLimDescarga}
                            onChange={(e) => setNovoVeicLimDescarga(e.target.value)}
                            className="h-8 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {novoVeicTipo === 'cavalo' && (
                    <div className="flex items-start gap-2">
                      <Checkbox
                        id="veic-sem-telemetria"
                        checked={novoVeicSemTelemetria}
                        onCheckedChange={(c) => setNovoVeicSemTelemetria(c === true)}
                        className="mt-0.5"
                      />
                      <div className="space-y-0.5">
                        <Label
                          htmlFor="veic-sem-telemetria"
                          className="text-xs font-medium leading-none"
                        >
                          Sem telemetria
                        </Label>
                        <p className="text-[11px] text-slate-500">
                          Marque quando o veículo não tiver rastreador: ele deixa de disparar o
                          alerta de falta de dados do motor de exceções.
                        </p>
                      </div>
                    </div>
                  )}

                  <DialogFooter>
                    <Button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                    >
                      Salvar Veículo
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {veiculos.map((v) => (
              <Card key={v.id} className="border-slate-200">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={v.tipo === 'cavalo' ? 'default' : 'secondary'}
                      className="text-[11px]"
                    >
                      {v.tipo === 'cavalo' ? 'Cavalo Mecânico' : 'Tanque / Reboque'}
                    </Badge>
                    <span className="font-mono text-sm font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                      {v.placa}
                    </span>
                  </div>
                  <CardTitle className="text-sm font-bold text-slate-800 pt-1">
                    {v.identificacao}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-1.5 text-slate-600">
                  {v.tipo === 'cavalo' ? (
                    <>
                      <div className="flex justify-between py-0.5 border-b border-slate-100">
                        <span>Média de referência:</span>
                        <span className="font-bold text-slate-900">
                          {v.media_referencia_kml?.toFixed(2)} km/L
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-100">
                        <span>Tolerância de consumo:</span>
                        <span className="font-bold text-slate-900">
                          ±{v.tolerancia_percentual}%
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-100">
                        <span>Limite de carga:</span>
                        <span className="font-bold text-emerald-700">
                          {v.limite_tempo_carga_horas} horas
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span>Limite de descarga:</span>
                        <span className="font-bold text-emerald-700">
                          {v.limite_tempo_descarga_horas} horas
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5 border-b border-slate-100">
                        <span>Telemetria:</span>
                        <span
                          className={
                            v.sem_telemetria
                              ? 'font-bold text-amber-700'
                              : 'font-bold text-emerald-700'
                          }
                        >
                          {v.sem_telemetria ? 'Sem telemetria' : 'Com telemetria'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="py-2 text-slate-500 italic">
                      Equipamento acoplado ao conjunto conforme período.
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 2. MOTORISTAS */}
        <TabsContent value="motoristas" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Motoristas cadastrados que interagem via WhatsApp (identificação por telefone).
            </div>
            <Dialog open={modalMotoristaAberto} onOpenChange={setModalMotoristaAberto}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Novo Motorista
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Cadastrar Motorista</DialogTitle>
                  <DialogDescription className="text-xs">
                    Informe o nome e número do WhatsApp com DDD.
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    adicionarMotorista({
                      nome: novoMotNome,
                      telefone: novoMotTel,
                      ativo: true,
                    })
                    toast.success('Motorista cadastrado!')
                    setModalMotoristaAberto(false)
                    setNovoMotNome('')
                    setNovoMotTel('')
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <Label htmlFor="mot-nome" className="text-xs">
                      Nome Completo
                    </Label>
                    <Input
                      id="mot-nome"
                      value={novoMotNome}
                      onChange={(e) => setNovoMotNome(e.target.value)}
                      placeholder="Ex: Carlos Eduardo de Oliveira"
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="mot-tel" className="text-xs">
                      WhatsApp (com DDD)
                    </Label>
                    <Input
                      id="mot-tel"
                      value={novoMotTel}
                      onChange={(e) => setNovoMotTel(e.target.value)}
                      placeholder="(81) 98877-6655"
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                    >
                      Salvar Motorista
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {motoristas.map((m) => (
              <Card key={m.id} className="border-slate-200">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold text-slate-900">{m.nome}</CardTitle>
                    <Badge
                      variant={m.ativo ? 'outline' : 'secondary'}
                      className="text-[10px] text-emerald-700 border-emerald-300"
                    >
                      {m.ativo ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs font-mono text-slate-600">
                    WhatsApp: {m.telefone}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-slate-500">
                  ID: <span className="font-mono text-slate-700">{m.id}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 3. PNEUS CADASTRADOS */}
        <TabsContent value="pneus" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-slate-800">Regra de ouro:</span> Cadastro
              pré-existente por caminhão. Se o motorista informar no WhatsApp um pneu não
              cadastrado, o sistema cria pendência para o gestor.
            </div>
            <Dialog open={modalPneuAberto} onOpenChange={setModalPneuAberto}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Cadastrar Pneu
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Cadastrar Número de Fogo do Pneu</DialogTitle>
                  <DialogDescription className="text-xs">
                    Identificador único gravado a fogo no flanco do pneu.
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    adicionarPneu({
                      numero_fogo: novoPneuFogo.toUpperCase().trim(),
                      veiculo_placa: novoPneuPlaca.toUpperCase().trim() || 'ESTOQUE',
                      posicao_atual: novoPneuPosicao || 'Galpão Olinda',
                      status: 'em_uso',
                    })
                    toast.success('Pneu adicionado ao cadastro da frota!')
                    setModalPneuAberto(false)
                    setNovoPneuFogo('')
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <Label htmlFor="pneu-fogo" className="text-xs">
                      Número de Fogo
                    </Label>
                    <Input
                      id="pneu-fogo"
                      placeholder="Ex: FOG-00512"
                      value={novoPneuFogo}
                      onChange={(e) => setNovoPneuFogo(e.target.value)}
                      required
                      className="h-9 text-xs font-mono uppercase"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="pneu-placa" className="text-xs">
                      Placa do Veículo Atual
                    </Label>
                    <Input
                      id="pneu-placa"
                      placeholder="Ex: PEA-7A89 ou ESTOQUE"
                      value={novoPneuPlaca}
                      onChange={(e) => setNovoPneuPlaca(e.target.value)}
                      className="h-9 text-xs uppercase"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="pneu-pos" className="text-xs">
                      Posição no Veículo
                    </Label>
                    <Input
                      id="pneu-pos"
                      placeholder="Ex: Tração 1E Externo ou Estepe"
                      value={novoPneuPosicao}
                      onChange={(e) => setNovoPneuPosicao(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                    >
                      Gravar Pneu
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Número de Fogo</th>
                  <th className="py-2.5 px-3 font-semibold">Veículo / Local</th>
                  <th className="py-2.5 px-3 font-semibold">Posição Atual</th>
                  <th className="py-2.5 px-3 font-semibold">Última Movimentação</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pneus.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {p.numero_fogo}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                      {p.veiculo_placa || 'Sem veículo'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{p.posicao_atual || '—'}</td>
                    <td className="py-2.5 px-3 text-slate-500">{p.data_ultima_movimentacao}</td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant="outline"
                        className={
                          p.status === 'em_uso'
                            ? 'text-emerald-700 border-emerald-300'
                            : p.status === 'recapagem'
                              ? 'text-amber-700 border-amber-300'
                              : 'text-slate-600 border-slate-300'
                        }
                      >
                        {p.status === 'em_uso'
                          ? 'Em Uso'
                          : p.status === 'recapagem'
                            ? 'Recapagem'
                            : p.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* 4. ITENS DE CHECKLIST */}
        <TabsContent value="checklist" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs text-slate-500">
              Itens inspecionados obrigatoriamente na saída e na entrada do período para rastrear
              responsabilidade.
            </div>
            <Dialog open={modalItemChk} onOpenChange={setModalItemChk}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Novo Item de Checklist
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Item de Checklist</DialogTitle>
                  <DialogDescription className="text-xs">
                    Configure um item para o cavalo ou reboque tanque.
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    adicionarItemChecklistConfig({
                      nome: novoItemNome,
                      tipo_veiculo: novoItemTipo,
                      foto_obrigatoria: novoItemFotoObrigatoria,
                    })
                    toast.success('Item de checklist configurado!')
                    setModalItemChk(false)
                    setNovoItemNome('')
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <Label htmlFor="item-chk-tipo" className="text-xs">
                      Tipo de Equipamento
                    </Label>
                    <Select
                      value={novoItemTipo}
                      onValueChange={(v: 'cavalo' | 'reboque') => setNovoItemTipo(v)}
                    >
                      <SelectTrigger id="item-chk-tipo" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cavalo">Cavalo Mecânico</SelectItem>
                        <SelectItem value="reboque">Tanque Reboque</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="item-chk-nome" className="text-xs">
                      Descrição do Item
                    </Label>
                    <Input
                      id="item-chk-nome"
                      placeholder="Ex: Mangote de descarga de etanol"
                      value={novoItemNome}
                      onChange={(e) => setNovoItemNome(e.target.value)}
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      id="chk-foto-obrig"
                      type="checkbox"
                      checked={novoItemFotoObrigatoria}
                      onChange={(e) => setNovoItemFotoObrigatoria(e.target.checked)}
                      className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                    />
                    <Label htmlFor="chk-foto-obrig" className="text-xs cursor-pointer">
                      Exigir foto obrigatória pelo WhatsApp
                    </Label>
                  </div>
                  <DialogFooter>
                    <Button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                    >
                      Gravar Item
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Card className="border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-600" />
                  Itens do Cavalo Mecânico
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {itensChecklistConfig
                  .filter((i) => i.tipo_veiculo === 'cavalo')
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg border bg-slate-50/50 flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-slate-800">{item.nome}</span>
                      {item.foto_obrigatoria ? (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-amber-800 border-amber-300 bg-amber-50"
                        >
                          Foto Obrigatória
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-slate-400">Opcional</span>
                      )}
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-cyan-600" />
                  Itens dos Reboques / Tanques
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {itensChecklistConfig
                  .filter((i) => i.tipo_veiculo === 'reboque')
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg border bg-slate-50/50 flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-slate-800">{item.nome}</span>
                      {item.foto_obrigatoria ? (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-amber-800 border-amber-300 bg-amber-50"
                        >
                          Foto Obrigatória
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-slate-400">Opcional</span>
                      )}
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 5. TABELA DE DIÁRIAS */}
        <TabsContent value="diarias" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs text-slate-500">
              Valores diários da Transalcool gravados no período: R$ 70, R$ 80, R$ 170 e R$ 180.
            </div>
            <Dialog open={modalDiariaAberto} onOpenChange={setModalDiariaAberto}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Nova Diária
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Nova Diária</DialogTitle>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    adicionarDiariaTabela({
                      nome: novaDiariaNome,
                      valor: Number(novaDiariaValor),
                    })
                    toast.success('Diária cadastrada!')
                    setModalDiariaAberto(false)
                    setNovaDiariaNome('')
                    setNovaDiariaValor('')
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <Label htmlFor="diaria-nome" className="text-xs">
                      Região / Nome
                    </Label>
                    <Input
                      id="diaria-nome"
                      value={novaDiariaNome}
                      onChange={(e) => setNovaDiariaNome(e.target.value)}
                      placeholder="Ex: Nordeste Especial"
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="diaria-valor" className="text-xs">
                      Valor (R$)
                    </Label>
                    <Input
                      id="diaria-valor"
                      type="number"
                      step="0.01"
                      value={novaDiariaValor}
                      onChange={(e) => setNovaDiariaValor(e.target.value)}
                      placeholder="80.00"
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                    >
                      Salvar Diária
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {diariasTabela.map((d) => (
              <Card key={d.id} className="border-slate-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {d.nome}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-black font-mono text-slate-900">
                    {formatarMoeda(d.valor)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Por dia fora da base</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 6. CATEGORIAS & POSTOS */}
        <TabsContent value="categorias" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Categorias de Despesas
                </CardTitle>
                <CardDescription className="text-xs">
                  Tipos de gastos operacionais no acerto.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Nova categoria..."
                    value={novaCategoria}
                    onChange={(e) => setNovaCategoria(e.target.value)}
                    className="h-8 text-xs"
                  />
                  <Button
                    size="sm"
                    className="h-8 text-xs bg-slate-900 text-white"
                    onClick={() => {
                      if (novaCategoria.trim()) {
                        adicionarCategoriaDespesa(novaCategoria.trim())
                        setNovaCategoria('')
                        toast.success('Categoria adicionada!')
                      }
                    }}
                  >
                    Adicionar
                  </Button>
                </div>
                <div className="space-y-1.5 pt-2">
                  {categoriasDespesa.map((c) => (
                    <div
                      key={c.id}
                      className="p-2 rounded bg-slate-50 border text-xs text-slate-700 flex justify-between"
                    >
                      <span>{c.nome}</span>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Fuel className="w-4 h-4 text-amber-500" />
                  Postos de Combustível Cadastrados
                </CardTitle>
                <CardDescription className="text-xs">
                  Cresce automaticamente conforme lançamentos de diesel e ARLA.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {postos.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-lg border bg-slate-50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">{p.nome}</div>
                      <div className="text-[11px] text-slate-500">{p.cidade_uf || 'Rodovia'}</div>
                    </div>
                    {p.conveniado ? (
                      <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px]">
                        Conveniado
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px]">
                        Padrão
                      </Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 7. EMPRESA */}
        <TabsContent value="empresa" className="space-y-4">
          <Card className="max-w-2xl border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Dados da Empresa (Transalcool)
              </CardTitle>
              <CardDescription className="text-xs">
                Configurações da matriz e parâmetros de alerta de inatividade do motorista.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="emp-razao" className="text-xs">
                  Razão Social
                </Label>
                <Input
                  id="emp-razao"
                  value={empresa.nome}
                  onChange={(e) => atualizarEmpresa({ nome: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="emp-cidade" className="text-xs">
                  Cidade / UF
                </Label>
                <Input
                  id="emp-cidade"
                  value={empresa.cidade_uf}
                  onChange={(e) => atualizarEmpresa({ cidade_uf: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="emp-dias" className="text-xs">
                  Alerta: Motorista sem lançamento há mais de N dias
                </Label>
                <Input
                  id="emp-dias"
                  type="number"
                  min="1"
                  max="30"
                  value={empresa.dias_sem_lancamento_alerta}
                  onChange={(e) =>
                    atualizarEmpresa({ dias_sem_lancamento_alerta: Number(e.target.value) })
                  }
                  className="h-9 text-xs font-mono max-w-[120px]"
                />
              </div>

              <Button
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                onClick={() => toast.success('Configurações da empresa salvas!')}
              >
                Salvar Alterações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
