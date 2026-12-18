// Componentes visuais base das telas VetorFrota (seção 9): cartão, número grande,
// rótulo e botão de ação — usados por Início, Caminhões, Ficha do Caminhão, Motoristas e Custos.
// Todo texto em português simples; âmbar apenas para alerta; botões com no mínimo 44 px.

import React from 'react'
import { cn } from '@/lib/utils'
import { CORES } from '@/lib/visual'

export function PageTitulo({
  titulo,
  subtitulo,
  acoes,
}: {
  titulo: string
  subtitulo?: string
  acoes?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: CORES.texto }}>
          {titulo}
        </h1>
        {subtitulo && (
          <p className="mt-1 text-sm" style={{ color: CORES.textoSecundario }}>
            {subtitulo}
          </p>
        )}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </div>
  )
}

export function Cartao({
  className,
  children,
  style,
}: {
  className?: string
  children: React.ReactNode
  style?: React.CSSProperties
}) {
  return (
    <div
      className={cn('rounded-xl border bg-white', className)}
      style={{ borderColor: CORES.borda, ...style }}
    >
      {children}
    </div>
  )
}

export function CartaoNumero({
  rotulo,
  valor,
  detalhe,
  alerta,
}: {
  rotulo: string
  valor: string
  detalhe?: string
  alerta?: boolean
}) {
  return (
    <div
      className={cn('rounded-xl border bg-white p-5 flex flex-col gap-1 min-w-0')}
      style={{
        borderColor: alerta ? CORES.alerta : CORES.borda,
        background: alerta ? CORES.alertaFundo : CORES.branco,
      }}
    >
      <span className="text-sm font-medium" style={{ color: CORES.textoSecundario }}>
        {rotulo}
      </span>
      <span
        className="text-3xl font-bold tracking-tight truncate"
        style={{ color: alerta ? CORES.alerta : CORES.texto }}
      >
        {valor}
      </span>
      {detalhe && (
        <span className="text-sm truncate" style={{ color: CORES.textoSecundario }}>
          {detalhe}
        </span>
      )}
    </div>
  )
}

export function Acao({
  children,
  onClick,
  tipo = 'button',
  variante = 'primaria',
  className,
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  tipo?: 'button' | 'submit'
  variante?: 'primaria' | 'contorno' | 'fantasma'
  className?: string
  disabled?: boolean
}) {
  const estilo =
    variante === 'primaria'
      ? { background: CORES.oliva, color: '#fff' }
      : variante === 'contorno'
        ? { background: 'transparent', color: CORES.oliva, border: `1.5px solid ${CORES.oliva}` }
        : { background: 'transparent', color: CORES.textoSecundario }
  return (
    <button
      type={tipo}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed',
        variante === 'fantasma' && 'hover:bg-black/5',
        className,
      )}
      style={{ ...estilo, ['--tw-ring-color' as string]: CORES.oliva }}
    >
      {children}
    </button>
  )
}
