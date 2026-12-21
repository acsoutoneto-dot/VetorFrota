import React, { useState } from 'react'
import {
  CheckCircle2,
  Edit3,
  Camera,
  Fuel,
  Droplets,
  Receipt,
  Truck,
  Disc,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { useFilaConferencia, type ItemFilaConferencia } from '@/hooks/use-fila-conferencia'
import { usePapel } from '@/hooks/use-papel'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatarMoeda } from '@/lib/calculos'
import { toast } from 'sonner'

export default function Conferencia() {
  const { nome } = usePapel()
  const { carregando, erro, itens: filaItens, confirmarSemAlterar, corrigirEConfirmar } =
    useFilaConferencia()

  // Estado do Modal de Edição & Correção
  const [itemEdicao, setItemEdicao] = useState<ItemFilaConferencia | null>(null)
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false)
  const [campoEditValor, setCampoEditValor] = useState('')
  const [motivoCorrecao, setMotivoCorrecao] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Visualizador de foto
  const [fotoVisualizar, setFotoVisualizar] = useState<string | null>(null)

  const abrirCorrecao = (item: ItemFilaConferencia) => {
    setItemEdicao(item)
    setCampoEditValor(item.valor !== undefined ? item.valor.toString() : '')
    setMotivoCorrecao('')
    setModalEdicaoAberto(true)
  }

  const handleConfirmarSemMexer = async (item: ItemFilaConferencia) => {
    const res = await confirmarSemAlterar(item.tipo, item.id)
    if (!res.ok) {
      toast.error(res.erro || 'Não foi possível confirmar o lançamento.')
      return
    }
    toast.success('Lançamento confirmado sem alterações!')
  }

  const handleSalvarCorrecao = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!itemEdicao) return

    const novosValores: Record<string, unknown> = {}
    if (campoEditValor && itemEdicao.valor !== undefined) {
      const novoValor = Number(campoEditValor)
      // viagem_carga usa valor_total_produto; os demais usam valor_total ou valor.
      if (itemEdicao.tipo === 'viagem') novosValores.valor_total_produto = novoValor
      else if (itemEdicao.tipo === 'diesel' || itemEdicao.tipo === 'arla')
        novosValores.valor_total = novoValor
      else novosValores.valor = novoValor
    }

    setSalvando(true)
    const res = await corrigirEConfirmar(itemEdicao.tipo, itemEdicao.id, novosValores)
    setSalvando(false)
    if (!res.ok) {
      toast.error(res.erro || 'Não foi possível salvar a correção.')
      return
    }
    toast.success(`Lançamento corrigido e confirmado. Motivo registrado: ${motivoCorrecao}`)
    setModalEdicaoAberto(false)
    setItemEdicao(null)
  }

  const iconePorTipo: Record<ItemFilaConferencia['tipo'], React.ReactNode> = {
    diesel: <Fuel className="w-5 h-5 text-amber-600" />,
    arla: <Droplets className="w-5 h-5 text-sky-600" />,
    despesa: <Receipt className="w-5 h-5 text-cyan-600" />,
    viagem: <Truck className="w-5 h-5 text-slate-700" />,
    pneu: <Disc className="w-5 h-5 text-rose-600" />,
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Fila de Conferência Humana
            <Badge className="bg-amber-500 text-slate-950 font-bold ml-2">
              {filaItens.length} pendentes
            </Badge>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Revisão obrigatória de cada lançamento enviado pelo motorista antes de virar registro
            contábil oficial.
          </p>
        </div>

        <div className="p-2 bg-slate-100 rounded-lg text-xs text-slate-700 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            Conferente ativo: <strong className="text-slate-900">{nome ?? '—'}</strong>
          </span>
        </div>
      </div>

      {/* Regra de auditoria explicada */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
        <div>
          <strong>Conferência manda para o livro de custos:</strong> ao confirmar (com ou sem
          correção), o lançamento vira linha do livro de custos automaticamente. Ainda não há
          coluna no banco para o diff da correção — o motivo informado aqui aparece só no aviso de
          confirmação, por enquanto.
        </div>
      </div>

      {erro && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          Não foi possível carregar a fila de conferência. Recarregue a página.
        </div>
      )}

      {/* Lista da Fila */}
      {carregando ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
      <div className="space-y-3">
        {filaItens.map((item) => (
            <Card
              key={`${item.tipo}-${item.id}`}
              className="border-slate-200 shadow-sm hover:border-slate-300 transition-all overflow-hidden"
            >
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Lado Esquerdo: Dados e Comprovante */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {iconePorTipo[item.tipo]}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{item.titulo}</span>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        Prestação #{item.prestacao_numero ?? '—'}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="text-[10px] bg-slate-100 text-slate-700"
                      >
                        Origem:{' '}
                        {item.origem === 'lido_ia_foto' ? 'Foto lida por IA' : 'Digitado motorista'}
                      </Badge>
                    </div>

                    <div className="text-xs text-slate-600">{item.subtitulo}</div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span>
                        Lançado por: <strong className="text-slate-600">{item.criado_por}</strong>
                      </span>
                      <span>•</span>
                      <span>Data: {item.data}</span>
                      <span>•</span>
                      <span>Horário: {new Date(item.criado_em).toLocaleTimeString('pt-BR')}</span>
                    </div>

                    {item.foto_comprovante ? (
                      <div className="pt-1.5 flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-6 text-[11px] text-amber-700 border-amber-300 bg-amber-50/50 hover:bg-amber-100 flex items-center gap-1"
                          onClick={() => setFotoVisualizar(item.foto_comprovante || null)}
                        >
                          <Camera className="w-3 h-3 text-amber-600" />
                          Ver Comprovante Anexo (Foto)
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-rose-600 font-semibold block pt-1">
                        ⚠️ Atenção: Lançamento enviado sem comprovante anexo.
                      </span>
                    )}
                  </div>
                </div>

                {/* Lado Direito: Valores & Ações Humanas */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  {item.valor !== undefined && (
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Valor</div>
                      <div className="text-base font-black font-mono text-slate-900">
                        {formatarMoeda(item.valor)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8 shadow-sm"
                      onClick={() => handleConfirmarSemMexer(item)}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Está certo
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="border-amber-400 text-amber-800 hover:bg-amber-50 font-bold text-xs h-8"
                      onClick={() => abrirCorrecao(item)}
                    >
                      <Edit3 className="w-3.5 h-3.5 mr-1" />
                      Corrigir e confirmar
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
        ))}

        {filaItens.length === 0 && (
          <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="text-base font-bold text-slate-800">Fila de conferência zerada!</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Todos os lançamentos foram revisados e validados pelo conferente.
            </p>
          </div>
        )}
      </div>
      )}

      {/* Modal de Correção e Confirmação */}
      <Dialog open={modalEdicaoAberto} onOpenChange={setModalEdicaoAberto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              Corrigir Lançamento & Confirmar
            </DialogTitle>
            <DialogDescription className="text-xs">
              Ajuste os valores extraídos incorretamente pela IA ou informados com erro pelo
              motorista.
            </DialogDescription>
          </DialogHeader>

          {itemEdicao && (
            <form onSubmit={handleSalvarCorrecao} className="space-y-3 pt-2">
              <div className="space-y-1">
                <Label htmlFor="edit-titulo" className="text-xs font-semibold">
                  Item
                </Label>
                <div className="p-2 rounded bg-slate-50 text-xs font-bold text-slate-800 border">
                  {itemEdicao.titulo}
                </div>
              </div>

              {itemEdicao.valor !== undefined && (
                <div className="space-y-1">
                  <Label htmlFor="edit-valor" className="text-xs font-semibold">
                    Valor Corrigido (R$)
                  </Label>
                  <Input
                    id="edit-valor"
                    type="number"
                    step="0.01"
                    value={campoEditValor}
                    onChange={(e) => setCampoEditValor(e.target.value)}
                    required
                    className="h-9 text-xs font-mono"
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="edit-motivo" className="text-xs font-semibold">
                  O que mudou? (Motivo da correção para aferir IA)
                </Label>
                <Input
                  id="edit-motivo"
                  placeholder="Ex: IA leu R$ 60,00 mas o cupom fiscal era R$ 65,00"
                  value={motivoCorrecao}
                  onChange={(e) => setMotivoCorrecao(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="submit"
                  disabled={salvando}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs h-9"
                >
                  {salvando ? 'Salvando…' : 'Salvar Correção e Confirmar'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Visualização de Foto em Alta Resolução */}
      <Dialog open={Boolean(fotoVisualizar)} onOpenChange={() => setFotoVisualizar(null)}>
        <DialogContent className="max-w-lg p-3">
          <DialogHeader>
            <DialogTitle className="text-sm">Comprovante Original Enviado</DialogTitle>
          </DialogHeader>
          {fotoVisualizar && (
            <div className="overflow-hidden rounded-lg border bg-black flex items-center justify-center max-h-[70vh]">
              <img
                src={fotoVisualizar}
                alt="Comprovante de despesa ou nota fiscal"
                className="w-full h-auto object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
