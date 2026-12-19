// Tela de acesso — login por e-mail e senha (Supabase Auth).
// Um único acesso por transportadora, como combinado.
// Depois de entrar, navega pelo papel: cliente vai ao Painel, equipe ao Console.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase/client'
import { Acao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import logoVetorFrota from '@/assets/logo-1-assinatura-horizontal-claro-91e1e.png'

// Campos do login: fundo oliva claro e borda oliva quando focados.
// O estilo de autofill fica em main.css (input:-webkit-autofill).
const CAMPO_CLASSE =
  'campo-login min-h-[44px] w-full rounded-lg border px-3 text-sm focus-visible:outline-none focus-visible:ring-2'

export default function TelaLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(null)
    setCarregando(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      })
      if (error) throw error

      // Papel vem de usuario_app (RLS libera a própria linha). Sem registro,
      // cai no Painel do cliente — comportamento seguro por padrão.
      const { data: usuario } = await supabase
        .from('usuario_app')
        .select('acesso')
        .eq('id', data.user.id)
        .maybeSingle()

      if (usuario?.acesso === 'equipe') {
        navigate('/console', { replace: true })
      } else {
        navigate('/painel', { replace: true })
      }
    } catch {
      setErro('E-mail ou senha incorretos. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div
      className="min-h-dvh flex items-center justify-center px-4"
      style={{ background: CORES.fundo, color: CORES.texto }}
    >
      <div className="w-full max-w-sm">
        {/* Logo direto sobre o fundo da página — sem caixa branca */}
        <img
          src={logoVetorFrota}
          alt="VetorFrota — Gestão de frota"
          width={1200}
          height={360}
          className="logo-login h-14 w-auto mb-6"
        />

        <div
          className="rounded-xl border p-6"
          style={{ borderColor: CORES.borda, background: CORES.fundo }}
        >
          <h1 className="text-xl font-bold mb-1">Acessar o sistema</h1>
          <p className="text-sm mb-5" style={{ color: CORES.textoSecundario }}>
            Use o e-mail e a senha que você recebeu.
          </p>

          <form onSubmit={entrar} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="vf-input min-h-[44px] w-full rounded-lg border px-3 text-sm focus-visible:outline-none focus-visible:ring-2"
                style={{ borderColor: CORES.borda, ['--tw-ring-color' as string]: CORES.oliva }}
              />{' '}
            </div>
            <div>
              <label htmlFor="senha" className="block text-sm font-medium mb-1">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                autoComplete="current-password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="vf-input min-h-[44px] w-full rounded-lg border px-3 text-sm focus-visible:outline-none focus-visible:ring-2"
                style={{ borderColor: CORES.borda, ['--tw-ring-color' as string]: CORES.oliva }}
              />{' '}
            </div>

            {erro && (
              <p
                className="rounded-lg border px-3 py-2 text-sm"
                style={{
                  borderColor: CORES.alerta,
                  background: CORES.alertaFundo,
                  color: CORES.texto,
                }}
                role="alert"
              >
                {erro}
              </p>
            )}

            <Acao tipo="submit" className="w-full" disabled={carregando}>
              {carregando ? 'Entrando…' : 'Entrar'}
            </Acao>
          </form>
        </div>
      </div>
    </div>
  )
}
