// Dialog genérico de "novo lançamento" (tarefa 2): um formulário simples de
// campos-valor que serve para diesel, ARLA, despesa, adiantamento, diária e
// viagem — cada tela passa a lista de campos e o que fazer ao salvar. Toda
// validação de regra de negócio (período aberto, mesma empresa, etc.) é feita
// pelo banco; aqui só convertemos texto -> número onde for o caso.

import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { lerComprovante } from '@/lib/leitura-ia'
import { descartarComprovante, enviarComprovante } from '@/lib/comprovantes'

export interface CampoLancamento {
  id: string
  label: string
  tipo?: 'texto' | 'numero' | 'data' | 'data_hora' | 'checkbox' | 'select' | 'foto'
  obrigatorio?: boolean
  valorInicial?: string
  opcoes?: { valor: string; rotulo: string }[]
  placeholder?: string
  passo?: string
}

interface FormLancamentoDialogProps {
  tituloBotao: string
  tituloModal: string
  descricao?: string
  campos: CampoLancamento[]
  onSalvar: (valores: Record<string, string>) => Promise<{ ok: boolean; erro?: string }>
  mensagemSucesso: string
  corBotao?: string
  /** Obrigatório quando há campo 'foto': define a pasta do arquivo. */
  pastaFoto?: { empresaId: string; periodoId: string }
  /** Mostra "Preencher pela foto": a IA lê o arquivo e a pessoa confere antes de salvar. */
  lerFoto?: boolean
}

export function FormLancamentoDialog({
  tituloBotao,
  tituloModal,
  descricao,
  campos,
  onSalvar,
  mensagemSucesso,
  corBotao = 'bg-slate-900 hover:bg-slate-800 text-white',
  pastaFoto,
  lerFoto,
}: FormLancamentoDialogProps) {
  const valoresPadrao = () =>
    Object.fromEntries(campos.map((c) => [c.id, c.valorInicial ?? (c.tipo === 'checkbox' ? 'false' : '')]))

  const [aberto, setAberto] = useState(false)
  const [valores, setValores] = useState<Record<string, string>>(valoresPadrao)
  const [salvando, setSalvando] = useState(false)
  const [arquivos, setArquivos] = useState<Record<string, File | undefined>>({})

  const atualizar = (id: string, valor: string) => setValores((v) => ({ ...v, [id]: valor }))

  const [lendo, setLendo] = useState(false)
  const preencherPelaFoto = async (arquivo: File) => {
    if (!pastaFoto) return
    setLendo(true)
    const res = await lerComprovante(arquivo, pastaFoto.empresaId)
    setLendo(false)
    if (res.ok === false) {
      toast.error(res.erro)
      return
    }
    if (res.documentos.length !== 1) {
      toast.warning(
        res.documentos.length === 0
          ? 'Não encontrei um comprovante nesse arquivo.'
          : `Esse arquivo tem ${res.documentos.length} comprovantes. Use o botão "Ler comprovantes com IA", no alto da página.`,
      )
      return
    }
    const doc = res.documentos[0]
    const lidos: Record<string, unknown> = {
      ...doc,
      valor: doc.valor_total,
      valor_total_produto: doc.valor_total,
    }
    const novos: Record<string, string> = {}
    for (const campo of campos) {
      const v = lidos[campo.id]
      if (v === null || v === undefined || v === '') continue
      novos[campo.id] = String(v)
    }
    // Data não lida fica vazia: "hoje" passaria por data do cupom.
    if (!doc.data) novos.data = ''
    setValores((v) => ({ ...v, ...novos }))
    if (doc.duvidas.length > 0) {
      toast.warning('Preenchi, mas confira com atenção.', {
        description: doc.duvidas.join(' '),
        duration: 12000,
      })
    } else toast.success('Preenchi pela foto. Confira antes de salvar.')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSalvando(true)
    const finais = { ...valores }
    const enviados: string[] = []
    const desfazer = () => Promise.all(enviados.map(descartarComprovante))
    for (const [campoId, arquivo] of Object.entries(arquivos)) {
      if (!arquivo || !pastaFoto) continue
      const envio = await enviarComprovante(arquivo, pastaFoto.empresaId, pastaFoto.periodoId)
      if (envio.ok === false) {
        await desfazer()
        setSalvando(false)
        toast.error(envio.erro)
        return
      }
      enviados.push(envio.caminho)
      finais[campoId] = envio.caminho
    }
    const res = await onSalvar(finais)
    setSalvando(false)
    if (!res.ok) {
      await desfazer()
      toast.error(res.erro || 'Não foi possível salvar o lançamento.')
      return
    }
    toast.success(mensagemSucesso)
    setValores(valoresPadrao())
    setArquivos({})
    setAberto(false)
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button size="sm" className={`text-xs font-bold ${corBotao}`}>
          <Plus className="w-3.5 h-3.5 mr-1" />
          {tituloBotao}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">{tituloModal}</DialogTitle>
          {descricao && <DialogDescription className="text-xs">{descricao}</DialogDescription>}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          {campos.map((campo) => (
            <div key={campo.id} className="space-y-1">
              <Label htmlFor={campo.id} className="text-xs font-semibold">
                {campo.label}
              </Label>

              {campo.tipo === 'checkbox' ? (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    id={campo.id}
                    type="checkbox"
                    checked={valores[campo.id] === 'true'}
                    onChange={(e) => atualizar(campo.id, e.target.checked ? 'true' : 'false')}
                    className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                  />
                </div>
              ) : campo.tipo === 'foto' ? (
                <>
                <input
                  id={campo.id}
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) =>
                    setArquivos((a) => ({ ...a, [campo.id]: e.target.files?.[0] }))
                  }
                  className="block w-full text-xs file:mr-3 file:h-10 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:text-xs file:font-semibold"
                />
                {lerFoto && arquivos[campo.id] && (
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2 min-h-[44px] w-full text-xs font-semibold"
                    disabled={lendo || salvando}
                    onClick={() => preencherPelaFoto(arquivos[campo.id]!)}
                  >
                    {lendo ? 'Lendo a foto…' : 'Preencher pela foto'}
                  </Button>
                )}
                </>
              ) : campo.tipo === 'select' ? (
                <select
                  id={campo.id}
                  value={valores[campo.id]}
                  onChange={(e) => atualizar(campo.id, e.target.value)}
                  required={campo.obrigatorio}
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-xs"
                >
                  <option value="" disabled>
                    Selecione…
                  </option>
                  {campo.opcoes?.map((op) => (
                    <option key={op.valor} value={op.valor}>
                      {op.rotulo}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id={campo.id}
                  type={
                    campo.tipo === 'numero'
                      ? 'number'
                      : campo.tipo === 'data'
                        ? 'date'
                        : campo.tipo === 'data_hora'
                          ? 'datetime-local'
                          : 'text'
                  }
                  step={campo.tipo === 'numero' ? (campo.passo ?? '0.01') : undefined}
                  placeholder={campo.placeholder}
                  value={valores[campo.id]}
                  onChange={(e) => atualizar(campo.id, e.target.value)}
                  required={campo.obrigatorio}
                  className="h-9 text-xs font-mono"
                />
              )}
            </div>
          ))}

          <DialogFooter className="pt-2">
            <Button type="submit" disabled={salvando || lendo} className={`w-full text-xs h-9 ${corBotao}`}>
              {salvando ? 'Salvando…' : 'Salvar Lançamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
