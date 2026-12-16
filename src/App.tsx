/* Main App Component - Handles routing (using react-router-dom), query client and other providers - use this file to add all routes */
import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppProvider } from '@/context/AppContext'
import Layout from '@/components/Layout'

const Index = lazy(() => import('@/pages/Index'))
const Painel = lazy(() => import('@/pages/Painel'))
const Periodos = lazy(() => import('@/pages/Periodos'))
const PeriodoDetalhe = lazy(() => import('@/pages/PeriodoDetalhe'))
const Conferencia = lazy(() => import('@/pages/Conferencia'))
const Cadastros = lazy(() => import('@/pages/Cadastros'))
const WhatsAppSimulador = lazy(() => import('@/pages/WhatsAppSimulador'))
const RelatorioPrestacao = lazy(() => import('@/pages/RelatorioPrestacao'))
const Documentos = lazy(() => import('@/pages/Documentos'))
const NotFound = lazy(() => import('@/pages/NotFound'))

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppProvider>
        <Suspense
          fallback={
            <div className="min-h-dvh flex items-center justify-center bg-[#0B1B2B] text-white">
              <div className="text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center mx-auto text-lg animate-pulse">
                  TA
                </div>
                <div className="text-sm font-semibold text-slate-300">
                  Carregando Agente de Relatórios de Viagens...
                </div>
              </div>
            </div>
          }
        >
          <Routes>
            {/* Tela de Login / Seleção de Perfil */}
            <Route path="/" element={<Index />} />

            {/* Rotas Autenticadas com Layout Global */}
            <Route element={<Layout />}>
              <Route path="/painel" element={<Painel />} />
              <Route path="/periodos" element={<Periodos />} />
              <Route path="/periodo/:id" element={<PeriodoDetalhe />} />
              <Route path="/conferencia" element={<Conferencia />} />
              <Route path="/cadastros" element={<Cadastros />} />
              <Route path="/whatsapp-simulador" element={<WhatsAppSimulador />} />
              <Route path="/relatorio-prestacao" element={<RelatorioPrestacao />} />
              <Route path="/documentos" element={<Documentos />} />
            </Route>

            {/* 404 e redirecionamento */}
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Suspense>
      </AppProvider>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
