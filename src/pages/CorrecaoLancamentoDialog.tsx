// Diálogo de correção de lançamento informado no fluxo do simulador WhatsApp.
// O motorista não digita números: a correção oferece opções de botão para os
// campos que a IA leu da foto (litros, valor, KM) e pede somente o que faltou.

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export interface LancamentoParaCorrecao {
  id: string
  tipo: 'diesel' | 'despesa'
  rotulo: string
  litros?: number
  valor?: number
  km?: number
}

interface OpcaoNum {
  campo: 'litros' | 'valor' | 'km'
  rotulo: string
  valor: number
}

const OPCOES_POR_CAMPO: Record<'litros' | 'valor' | 'km', OpcaoNum[]> = {
  litros: [
    { campo: 'litros', rotulo: '100 L', valor: 100 },
    { campo: 'litros', rotulo: '150 L', valor: 150 },
    { campo: 'litros', rotulo: '200 L', valor: 200 },
    { campo: 'litros', rotulo: '300 L', valor: 300 },
  ],
  valor: [
    { campo: 'valor', rotulo: 'R$ 100', valor: 100 },
    { campo: 'valor', rotulo: 'R$ 300', valor: 300 },
    { campo: 'valor', rotulo: 'R$ 600', valor: 600 },
    { campo: 'valor', rotulo: 'R$ 2.065', valor: 2065 },
  ],
  km: [
    { campo: 'km', rotulo: '104.500', valor: 104500 },
    { campo: 'km', rotulo: '104.620', valor: 104620 },
    { campo: 'km', rotulo: '105.000', valor: 105000 },
    { campo: 'km', rotulo: '105.400', valor: 105400 },
  ],
}

// Opção "outro": no simulador o motorista não digita número — correção limitada
// às leituras mais comuns; valores fora da lista seguem para conferência humana.
export function CorrecaoLancamentoDialog({
  aberto,
  lancamento,
  onFechar,
  onConfirmar,
}: {
  aberto: boolean
  lancamento: LancamentoParaCorrecao | null
  onFechar: () => void
  onConfirmar: (
    id: string,
    tipo: 'diesel' | 'despesa',
    valores: Record<string, unknown>,
    diff: string,
  ) => void
}) {
  const [valores, setValores] = useState<Record<string, number>>({})

  // Reinicia as escolhas a cada novo lançamento aberto no diálogo
  const chaveDialogo = lancamento ? `${lancamento.tipo}-${lancamento.id}` : ''
  const [ultimaChave, setUltimaChave] = useState('')
  if (aberto && lancamento && chaveDialogo !== ultimaChave) {
    setUltimaChave(chaveDialogo)
    setValores({})
  }

  if (!lancamento) return null

  const campos: ('litros' | 'valor' | 'km')[] =
    lancamento.tipo === 'diesel' ? ['litros', 'valor', 'km'] : ['valor']

  const alterar = (campo: string, valor: number) => setValores((v) => ({ ...v, [campo]: valor }))

  const confirmar = () => {
    const valoresNovos: Record<string, unknown> = {}
    const partes: string[] = []
    for (const campo of campos) {
      if (valores[campo] !== undefined) {
        valoresNovos[campo] = valores[campo]
        partes.push(`${campo} → ${valores[campo]}`)
      }
    }
    onConfirmar(lancamento.id, lancamento.tipo, valoresNovos, partes.join(', '))
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Corrigir lançamento</DialogTitle>
          <DialogDescription>
            {lancamento.rotulo}. Toque no valor correto de cada campo — os dados vão para a fila de
            conferência do gestor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {campos.map((campo) => (
            <div key={campo} className="space-y-1.5">
              <Label className="text-xs uppercase font-bold text-slate-500">
                {campo === 'litros'
                  ? 'Litros abastecidos'
                  : campo === 'valor'
                    ? 'Valor pago (R$)'
                    : 'KM no painel'}
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {OPCOES_POR_CAMPO[campo].map((op) => (
                  <button
                    key={op.rotulo}
                    type="button"
                    aria-pressed={valores[campo] === op.valor}
                    onClick={() => alterar(campo, op.valor)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      valores[campo] === op.valor
                        ? 'bg-amber-500 border-amber-500 text-slate-950'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                    }`}
                  >
                    {op.rotulo}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onFechar}>
            Cancelar
          </Button>
          <Button
            size="sm"
            className="bg-[#5B6B3A] hover:bg-[#4d5c30] text-white font-bold"
            onClick={confirmar}
          >
            Salvar correção
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
