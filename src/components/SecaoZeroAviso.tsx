import React, { useState, useEffect } from 'react'
import { AlertTriangle, Clock, Sparkles, WifiOff, Layers, Info } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export const SecaoZeroAviso: React.FC = () => {
  const [horarioBSB, setHorarioBSB] = useState<string>('')

  useEffect(() => {
    const atualizar = () => {
      const now = new Date()
      setHorarioBSB(
        new Intl.DateTimeFormat('pt-BR', {
          timeZone: 'America/Sao_Paulo',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }).format(now),
      )
    }
    atualizar()
    const timer = setInterval(atualizar, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="bg-slate-900 text-slate-100 text-xs border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge
          variant="outline"
          className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-[11px] font-semibold"
        >
          <Sparkles className="w-3 h-3 mr-1" />
          Piloto Transalcool (Olinda/PE) — DEMONSTRAÇÃO
        </Badge>
        <span className="text-slate-300 flex items-center gap-1">
          <Info className="w-3 h-3 text-cyan-400" />
          Sem rastreador/telemetria · Cálculos 100% no sistema (nunca por IA) · Decimais exatos
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1 text-slate-300 font-mono">
          <Clock className="w-3 h-3 text-amber-400" />
          BSB: {horarioBSB || '12:00:00'}
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-[11px]"
          title="Ambiente local com simulação e persistência localStorage"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Modo Demonstrativo
        </span>
      </div>
    </div>
  )
}
