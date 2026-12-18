// AuthGate: barra a entrada enquanto a sessão Supabase não existe.
// Sem usuário: mostra a tela de login. Com usuário: libera o app.

import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { supabase } from '@/lib/supabase/client'
import TelaLogin from '@/pages/TelaLogin'
import { CORES } from '@/lib/visual'

export function AuthGate({ children }: { children?: React.ReactNode }) {
  const [carregando, setCarregando] = useState(true)
  const [logado, setLogado] = useState(false)

  useEffect(() => {
    let ativo = true
    supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return
      setLogado(!!data.session)
      setCarregando(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      setLogado(!!sessao)
      setCarregando(false)
    })
    return () => {
      ativo = false
      sub.subscription.unsubscribe()
    }
  }, [])

  if (carregando) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center"
        style={{ background: CORES.fundo }}
      >
        <span className="text-sm" style={{ color: CORES.textoSecundario }}>
          Carregando…
        </span>
      </div>
    )
  }

  // Usado como rota de layout (<Route element={<AuthGate />}>): sem children,
  // as rotas aninhadas chegam pelo Outlet do react-router.
  return logado ? children != null ? <>{children}</> : <Outlet /> : <TelaLogin />
}
