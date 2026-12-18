// Papel do usuário logado, lido de usuario_app (tabela restrita com RLS):
// acesso 'cliente' | 'equipe' — decide o destino do login e o que aparece no menu.

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'

type Acesso = Database['public']['Enums']['perfil_acesso']
type Perfil = Database['public']['Enums']['perfil_usuario_app']

export type PapelUsuario = {
  acesso: Acesso | null
  perfil: Perfil | null
  nome: string | null
  empresaId: string | null
  carregando: boolean
  ehEquipe: boolean
}

// Lê o registro do próprio usuário em usuario_app; sem registro (ou sem
// sessão) é cliente sem dados — o menu fica no básico do cliente.
export function usePapel(): PapelUsuario {
  const [papel, setPapel] = useState<PapelUsuario>({
    acesso: null,
    perfil: null,
    nome: null,
    empresaId: null,
    carregando: true,
    ehEquipe: false,
  })

  useEffect(() => {
    let ativo = true
    const carregar = async () => {
      const { data: sessao } = await supabase.auth.getSession()
      if (!sessao?.session) {
        if (ativo) {
          setPapel({
            acesso: null,
            perfil: null,
            nome: null,
            empresaId: null,
            carregando: false,
            ehEquipe: false,
          })
        }
        return
      }
      const { data } = await supabase
        .from('usuario_app')
        .select('acesso, perfil, nome, empresa_id')
        .eq('id', sessao.session.user.id)
        .maybeSingle()
      if (!ativo) return
      const acesso = (data?.acesso as Acesso) ?? null
      setPapel({
        acesso,
        perfil: (data?.perfil as Perfil) ?? null,
        nome: data?.nome ?? null,
        empresaId: data?.empresa_id ?? null,
        carregando: false,
        ehEquipe: acesso === 'equipe',
      })
    }
    carregar()
    const { data: sub } = supabase.auth.onAuthStateChange((_evento) => {
      carregar()
    })
    return () => {
      ativo = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return papel
}
