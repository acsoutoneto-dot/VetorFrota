import React, { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  FileSpreadsheet,
  CheckSquare,
  Settings,
  FolderArchive,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Truck,
  RotateCcw,
  UserCheck,
  ChevronRight,
  Shield,
  FileText,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { SecaoZeroAviso } from '@/components/SecaoZeroAviso'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PerfilUsuario } from '@/types'

export default function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)

  const { usuarioAtual, empresa, trocarPerfil, totalAConferir, totalAlertas, resetarParaDemo } =
    useApp()

  const [mobileMenuAberto, setMobileMenuAberto] = useState(false)

  // Acessibilidade: gerenciar foco nas mudanças de rota
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
    setMobileMenuAberto(false)
  }, [pathname])

  const navItens = [
    {
      to: '/painel',
      rotulo: 'Painel do Gestor',
      icone: LayoutDashboard,
      perfis: ['gestor'],
      alertaBadge: totalAlertas > 0 ? totalAlertas : undefined,
    },
    {
      to: '/periodos',
      rotulo: 'Períodos de Viagens',
      icone: FileSpreadsheet,
      perfis: ['gestor', 'conferente'],
    },
    {
      to: '/conferencia',
      rotulo: 'Fila de Conferência',
      icone: CheckSquare,
      perfis: ['gestor', 'conferente'],
      badge: totalAConferir > 0 ? totalAConferir : undefined,
    },
    {
      to: '/whatsapp-simulador',
      rotulo: 'WhatsApp Motorista',
      icone: MessageSquare,
      perfis: ['gestor', 'motorista', 'conferente'],
      destaque: true,
    },
    {
      to: '/relatorio-prestacao',
      rotulo: 'Relatório Oficial (PDF)',
      icone: FileText,
      perfis: ['gestor', 'conferente', 'motorista'],
    },
    {
      to: '/documentos',
      rotulo: 'Documentos do Período',
      icone: FolderArchive,
      perfis: ['gestor', 'conferente'],
    },
    {
      to: '/cadastros',
      rotulo: 'Cadastros da Frota',
      icone: Settings,
      perfis: ['gestor'],
    },
  ]

  // Filtra itens permitidos ou visíveis
  const itensVisiveis = navItens.filter((item) => item.perfis.includes(usuarioAtual.perfil))

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F9] text-slate-900 font-sans">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-amber-500 focus:text-slate-950 focus:font-bold focus:rounded-md focus:shadow-lg focus:ring-2 focus:ring-amber-400"
      >
        Pular para o conteúdo principal
      </a>

      {/* Faixa técnica superior com status de integração e hora de Brasília */}
      <SecaoZeroAviso />

      {/* Barra de cabeçalho unificada */}
      <header className="bg-[#0B1B2B] text-white border-b border-slate-800 sticky top-0 z-40 px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-white hover:bg-slate-800"
            onClick={() => setMobileMenuAberto((v) => !v)}
            aria-label={mobileMenuAberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileMenuAberto}
          >
            {mobileMenuAberto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>

          <NavLink
            to={usuarioAtual.perfil === 'motorista' ? '/whatsapp-simulador' : '/painel'}
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md p-1"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black text-sm tracking-wider shadow-sm">
              TA
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                Agente de Relatórios
              </div>
              <div className="text-sm font-extrabold text-white leading-tight flex items-center gap-1.5">
                {empresa.nome.split(' ')[0]}
                <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded font-normal">
                  {empresa.cidade_uf}
                </span>
              </div>
            </div>
          </NavLink>
        </div>

        {/* Perfil ativo e seletor rápido */}
        <div className="flex items-center gap-2">
          {/* Alertas rápidos */}
          {totalAlertas > 0 && (
            <NavLink
              to="/painel"
              className="hidden sm:flex items-center gap-1.5 bg-red-950/80 border border-red-500/40 text-red-200 text-xs px-2.5 py-1 rounded-md hover:bg-red-900/60 transition-colors"
              title="Alertas operacionais em aberto"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="font-bold">{totalAlertas}</span> alertas
            </NavLink>
          )}

          {/* Troca de perfil do piloto */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700 hover:text-white flex items-center gap-2 text-xs font-medium"
                aria-label="Perfil do usuário e alternância de papel no piloto"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="hidden sm:inline capitalize font-semibold text-amber-400">
                  {usuarioAtual.perfil}:
                </span>
                <span className="max-w-[120px] truncate">{usuarioAtual.nome.split(' ')[0]}</span>
                <ChevronRight className="w-3.5 h-3.5 rotate-90 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-64 bg-slate-900 text-white border-slate-800"
            >
              <DropdownMenuLabel className="text-xs text-slate-400 font-normal">
                Perfil Atual no Piloto:
              </DropdownMenuLabel>
              <div className="px-2 py-1.5 text-sm font-bold text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                {usuarioAtual.nome}
              </div>
              <div className="px-2 pb-2 text-[11px] text-slate-400">
                Email: {usuarioAtual.email}
              </div>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-amber-400 font-bold">
                Alternar Papel (Piloto Transalcool):
              </DropdownMenuLabel>
              <DropdownMenuItem
                className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800 text-xs flex items-center justify-between"
                onClick={() => {
                  trocarPerfil('gestor')
                  navigate('/painel')
                }}
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  Gestor de Frota (Total)
                </span>
                {usuarioAtual.perfil === 'gestor' && (
                  <Badge variant="outline" className="text-[10px] border-amber-500 text-amber-400">
                    Ativo
                  </Badge>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800 text-xs flex items-center justify-between"
                onClick={() => {
                  trocarPerfil('conferente')
                  navigate('/conferencia')
                }}
              >
                <span className="flex items-center gap-2">
                  <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                  Conferente (Fila de Revisão)
                </span>
                {usuarioAtual.perfil === 'conferente' && (
                  <Badge variant="outline" className="text-[10px] border-cyan-500 text-cyan-400">
                    Ativo
                  </Badge>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer hover:bg-slate-800 focus:bg-slate-800 text-xs flex items-center justify-between"
                onClick={() => {
                  trocarPerfil('motorista')
                  navigate('/whatsapp-simulador')
                }}
              >
                <span className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-emerald-400" />
                  Motorista (Severino / WhatsApp)
                </span>
                {usuarioAtual.perfil === 'motorista' && (
                  <Badge
                    variant="outline"
                    className="text-[10px] border-emerald-500 text-emerald-400"
                  >
                    Ativo
                  </Badge>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem
                className="cursor-pointer text-xs text-rose-300 hover:bg-rose-950/50 focus:bg-rose-950/50"
                onClick={resetarParaDemo}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-2 text-rose-400" />
                Restaurar Dados Demo Originais
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-white hover:bg-slate-800 text-xs"
            onClick={() => navigate('/')}
            aria-label="Sair da sessão ou alternar para tela de login"
          >
            <LogOut className="w-4 h-4 sm:mr-1" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </header>

      {/* Estrutura principal: Sidebar Desktop + Conteúdo */}
      <div className="flex-1 flex overflow-hidden">
        {/* Barra lateral desktop */}
        <aside
          aria-label="Navegação Principal"
          className="hidden md:flex flex-col w-64 bg-[#0B1B2B] text-slate-300 border-r border-slate-800 flex-shrink-0 justify-between select-none"
        >
          <div className="p-4 space-y-1 overflow-y-auto">
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Módulos Operacionais
            </div>

            <nav aria-label="Menu Principal" className="space-y-1">
              {itensVisiveis.map((item) => {
                const Icone = item.icone
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3">
                          <Icone
                            className={`w-4 h-4 ${
                              isActive
                                ? 'text-slate-950'
                                : item.destaque
                                  ? 'text-emerald-400'
                                  : 'text-slate-400'
                            }`}
                          />
                          <span>{item.rotulo}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {item.badge !== undefined && (
                            <Badge
                              variant="destructive"
                              className={`px-1.5 py-0.2 text-[11px] font-bold ${
                                isActive ? 'bg-slate-950 text-white' : 'bg-red-600'
                              }`}
                            >
                              {item.badge}
                            </Badge>
                          )}
                          {item.alertaBadge !== undefined && (
                            <Badge
                              className={`px-1.5 py-0.2 text-[11px] font-bold ${
                                isActive
                                  ? 'bg-slate-950 text-amber-400'
                                  : 'bg-amber-500 text-slate-950'
                              }`}
                            >
                              {item.alertaBadge}
                            </Badge>
                          )}
                        </div>
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>

          {/* Rodapé da sidebar com dados do cavalo mecânico ativo e atalho */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                Conjunto Ativo
              </span>
              <span className="font-mono text-emerald-400 font-bold">PEA-7A89</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Piloto Transalcool: Transporte de Álcool Etílico a granel sem telemetria.
            </p>
          </div>
        </aside>

        {/* Drawer Mobile */}
        {mobileMenuAberto && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu de Navegação Móvel"
            className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuAberto(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setMobileMenuAberto(false)
            }}
          >
            <div
              role="document"
              tabIndex={0}
              className="w-72 max-w-[85%] h-full bg-[#0B1B2B] text-slate-200 p-4 flex flex-col justify-between shadow-2xl focus:outline-none"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-xs">
                      TA
                    </div>
                    <div>
                      <div className="text-xs font-bold text-amber-400 uppercase">Transalcool</div>
                      <div className="text-xs text-white">Agente de Viagens</div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileMenuAberto(false)}
                    aria-label="Fechar menu móvel"
                  >
                    <X className="w-5 h-5 text-white" />
                  </Button>
                </div>

                <nav aria-label="Menu Móvel" className="space-y-1">
                  {itensVisiveis.map((item) => {
                    const Icone = item.icone
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuAberto(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold ${
                            isActive
                              ? 'bg-amber-500 text-slate-950 font-bold'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`
                        }
                      >
                        <div className="flex items-center gap-3">
                          <Icone className="w-4 h-4" />
                          <span>{item.rotulo}</span>
                        </div>
                        {item.badge !== undefined && (
                          <Badge variant="destructive" className="text-xs">
                            {item.badge}
                          </Badge>
                        )}
                      </NavLink>
                    )
                  })}
                </nav>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-slate-800 text-slate-200 border-slate-700 justify-start"
                  onClick={() => {
                    setMobileMenuAberto(false)
                    navigate('/')
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Voltar ao Início / Login
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Área principal de conteúdo */}
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 overflow-y-auto focus:outline-none p-4 md:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
