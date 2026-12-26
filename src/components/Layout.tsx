// Layout VetorFrota: menu grafite (#2B2E33), item ativo oliva (#6B7D45 no grafite),
// fundo #F4F4F1. No celular o menu vira barra no topo com gaveta; as páginas rolam na horizontal.
// Itens de fases futuras ficam OCULTOS (nada de "em breve").

import React, { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  LogOut,
  Home,
  Truck,
  Users,
  Route,
  Wallet,
  FileText,
  Monitor,
  CircleDot,
  FolderOpen,
  ClipboardCheck,
  Receipt,
  Settings,
} from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { usePapel } from '@/hooks/use-papel'
import { CORES } from '@/lib/visual'
import logoVetorFrota from '@/assets/logo-1-assinatura-horizontal-grafite-5e357.png'

const NAV = [
  { to: '/inicio', rotulo: 'Início', icone: Home, soEquipe: false },
  { to: '/caminhoes', rotulo: 'Caminhões', icone: Truck, soEquipe: false },
  { to: '/motoristas', rotulo: 'Motoristas', icone: Users, soEquipe: false },
  { to: '/periodos', rotulo: 'Viagens', icone: Route, soEquipe: false },
  { to: '/conferencia', rotulo: 'Conferência', icone: ClipboardCheck, soEquipe: false },
  { to: '/comprovantes', rotulo: 'Comprovantes', icone: Receipt, soEquipe: false },
  { to: '/custos', rotulo: 'Custos', icone: Wallet, soEquipe: false },
  { to: '/documentos-multas', rotulo: 'Documentos e multas', icone: FolderOpen, soEquipe: false },
  { to: '/relatorio-prestacao', rotulo: 'Relatórios', icone: FileText, soEquipe: false },
  { to: '/cadastros', rotulo: 'Cadastros e acessos', icone: Settings, soEquipe: false },
]

// Itens exclusivos da equipe VetorFrota — cliente não vê o Console nem Pneus.
const NAV_EQUIPE = [
  { to: '/console', rotulo: 'Console', icone: Monitor, soEquipe: true },
  { to: '/pneus', rotulo: 'Pneus', icone: CircleDot, soEquipe: true },
]

export default function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { ehEquipe, carregando: papelCarregando } = usePapel()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)
  const drawerRef = useRef<HTMLDivElement>(null)
  const [gavetaAberta, setGavetaAberta] = useState(false)

  // Acessibilidade: ao trocar de rota, volta ao topo, move o foco e fecha a gaveta
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
    setGavetaAberta(false)
  }, [pathname])

  // Foco entra na gaveta ao abrir, Escape fecha e devolve o foco ao botão
  const botaoGavetaRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (gavetaAberta) {
      drawerRef.current?.focus()
    }
  }, [gavetaAberta])

  const sair = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const itensNav = (aoClicar?: () => void) =>
    NAV.concat(ehEquipe ? NAV_EQUIPE : []).map((item) => {
      const Icone = item.icone
      return (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={aoClicar}
          className={({ isActive }) =>
            `flex min-h-[44px] items-center gap-3 px-3 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
              isActive ? 'text-white' : 'text-[#C9CBCF] hover:bg-white/10'
            }`
          }
          style={({ isActive }) =>
            isActive
              ? { background: CORES.grafiteAtivo, ['--tw-ring-color' as string]: '#fff' }
              : { ['--tw-ring-color' as string]: '#fff' }
          }
        >
          <Icone className="w-4 h-4 shrink-0" />
          <span>{item.rotulo}</span>
        </NavLink>
      )
    })

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ background: CORES.fundo, color: CORES.texto }}
    >
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:font-bold focus:rounded-lg focus:ring-2"
        style={{ ['--tw-ring-color' as string]: CORES.oliva }}
      >
        Pular para o conteúdo principal
      </a>

      {/* Cabeçalho: no celular concentra o menu (gaveta); no desktop só a marca */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-4 py-2.5"
        style={{ background: CORES.grafite }}
      >
        <div className="flex items-center gap-2">
          <button
            ref={botaoGavetaRef}
            type="button"
            className="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-white focus-visible:outline-none focus-visible:ring-2"
            style={{ ['--tw-ring-color' as string]: '#fff' }}
            onClick={() => setGavetaAberta((v) => !v)}
            aria-label={gavetaAberta ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={gavetaAberta}
            aria-controls="menu-gaveta"
          >
            {gavetaAberta ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <NavLink
            to="/inicio"
            className="flex items-center rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2"
            style={{ ['--tw-ring-color' as string]: '#fff' }}
          >
            {/* Versão própria para fundo escuro (texto branco), direto no grafite —
                sem chip provisório. */}
            <img
              src={logoVetorFrota}
              alt="VetorFrota — Gestão de frota"
              width={1200}
              height={360}
              className="h-7 w-auto"
            />
          </NavLink>
        </div>
        <button
          type="button"
          onClick={sair}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#C9CBCF] hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2"
          style={{ ['--tw-ring-color' as string]: '#fff' }}
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </header>

      <div className="flex-1 flex">
        {/* Menu lateral (desktop) */}
        <aside
          aria-label="Menu principal"
          className="hidden md:flex flex-col w-60 shrink-0 px-3 py-4 gap-1 sticky top-[57px] h-[calc(100dvh-57px)] overflow-y-auto"
          style={{ background: CORES.grafite }}
        >
          {papelCarregando ? (
            <div className="h-4 w-28 rounded bg-white/10 animate-pulse mx-3" aria-hidden="true" />
          ) : (
            itensNav()
          )}
        </aside>

        {/* Gaveta (celular) */}
        {gavetaAberta && (
          <div
            className="md:hidden fixed inset-0 z-50 bg-black/50"
            onClick={() => setGavetaAberta(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setGavetaAberta(false)
                botaoGavetaRef.current?.focus()
              }
            }}
          >
            <div
              id="menu-gaveta"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              tabIndex={-1}
              className="w-72 max-w-[85%] h-full p-3 flex flex-col gap-1 focus:outline-none"
              style={{ background: CORES.grafite }}
              onClick={(e) => e.stopPropagation()}
            >
              {!papelCarregando && itensNav(() => setGavetaAberta(false))}
            </div>
          </div>
        )}

        <main
          id="conteudo-principal"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 min-w-0 px-4 py-6 md:px-8 md:py-8 focus:outline-none"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
