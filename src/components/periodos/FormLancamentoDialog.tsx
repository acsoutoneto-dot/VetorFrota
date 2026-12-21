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

export interface CampoLancamento {
  id: string
  label: string
  tipo?: 'texto' | 'numero' | 'data' | 'data_hora' | 'checkbox' | 'select'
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
}

export function FormLancamentoDialog({
  tituloBotao,
  tituloModal,
  descricao,
  campos,
  onSalvar,
  mensagemSucesso,
  corBotao = 'bg-slate-900 hover:bg-slate-800 text-white',
}: FormLancamentoDialogProps) {
  const valoresPadrao = () =>
    Object.fromEntries(campos.map((c) => [c.id, c.valorInicial ?? (c.tipo === 'checkbox' ? 'false' : '')]))

  const [aberto, setAberto] = useState(false)
  const [valores, setValores] = useState<Record<string, string>>(valoresPadrao)
  const [salvando, setSalvando] = useState(false)

  const atualizar = (id: string, valor: string) => setValores((v) => ({ ...v, [id]: valor }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSalvando(true)
    const res = await onSalvar(valores)
    setSalvando(false)
    if (!res.ok) {
      toast.error(res.erro || 'Não foi possível salvar o lançamento.')
      return
    }
    toast.success(mensagemSucesso)
    setValores(valoresPadrao())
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
            <Button type="submit" disabled={salvando} className={`w-full text-xs h-9 ${corBotao}`}>
              {salvando ? 'Salvando…' : 'Salvar Lançamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
