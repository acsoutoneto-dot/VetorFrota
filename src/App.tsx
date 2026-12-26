import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppProvider } from '@/context/AppContext'
import Layout from '@/components/Layout'
import { AuthGate } from '@/components/AuthGate'

const Inicio = lazy(() => import('@/pages/Inicio'))
const Caminhoes = lazy(() => import('@/pages/Caminhoes'))
const FichaCaminhao = lazy(() => import('@/pages/FichaCaminhao'))
const Motoristas = lazy(() => import('@/pages/Motoristas'))
const FichaMotorista = lazy(() => import('@/pages/FichaMotorista'))
const Custos = lazy(() => import('@/pages/Custos'))
const Periodos = lazy(() => import('@/pages/Periodos'))
const PeriodoDetalhe = lazy(() => import('@/pages/PeriodoDetalhe'))
const Comprovantes = lazy(() => import('@/pages/Comprovantes'))
const Conferencia = lazy(() => import('@/pages/Conferencia'))
const Cadastros = lazy(() => import('@/pages/Cadastros'))
const WhatsAppSimulador = lazy(() => import('@/pages/WhatsAppSimulador'))
const RelatorioPrestacao = lazy(() => import('@/pages/RelatorioPrestacao'))
const Documentos = lazy(() => import('@/pages/Documentos'))
const DocumentosMultas = lazy(() => import('@/pages/DocumentosNovo'))
const Console = lazy(() => import('@/pages/Console'))
const Pneus = lazy(() => import('@/pages/Pneus'))
const NotFound = lazy(() => import('@/pages/NotFound'))

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppProvider>
        <Suspense
          fallback={
            <div className="min-h-dvh flex items-center justify-center bg-[#F4F4F1]">
              <div className="text-center space-y-3">
                <div
                  className="w-10 h-10 rounded-xl text-white font-black flex items-center justify-center mx-auto text-lg animate-pulse"
                  style={{ background: '#5B6B3A' }}
                  aria-hidden="true"
                >
                  V
                </div>
                <div className="text-sm font-semibold text-[#5E6166]">Carregando VetorFrota…</div>
              </div>
            </div>
          }
        >
          <Routes>
            {/* Um único AuthGate > Layout para TODO o app autenticado. Antes existiam
                4 blocos de rotas separados, cada um com seu próprio <Route element={<Layout/>}>
                — e só o primeiro (Início) estava dentro do AuthGate. Isso causava dois
                problemas: (1) qualquer pessoa com o link de /caminhoes, /custos, /periodos
                etc. entrava sem logar, pulando o AuthGate inteiro; (2) ao navegar de uma
                dessas rotas "de fora" de volta para /inicio, o AuthGate (e o Layout dentro
                dele) desmontava e remontava do zero, reiniciando a verificação de sessão —
                na hora exata em que isso acontecia, o hook de dados do Início podia renderizar
                antes da sessão terminar de confirmar, aparecendo "sem informações" até a
                próxima atualização. Com um AuthGate só por cima de tudo, a sessão é checada
                uma vez e todas as páginas ficam protegidas e navegam sem remontar o app inteiro. */}
            <Route path="/" element={<AuthGate />}>
              <Route element={<Layout />}>
                <Route index element={<Inicio />} />
                <Route path="inicio" element={<Inicio />} />
                <Route path="caminhoes" element={<Caminhoes />} />
                <Route path="caminhoes/:id" element={<FichaCaminhao />} />
                <Route path="motoristas" element={<Motoristas />} />
                <Route path="motoristas/:id" element={<FichaMotorista />} />
                <Route path="custos" element={<Custos />} />
                <Route path="pneus" element={<Pneus />} />
                <Route path="viagens" element={<Periodos />} />
                <Route path="viagens/:id" element={<PeriodoDetalhe />} />
                <Route path="relatorios" element={<RelatorioPrestacao />} />
                <Route path="documentos-multas" element={<DocumentosMultas />} />
                <Route path="configuracoes" element={<Documentos />} />

                {/* Console da equipe VetorFrota */}
                <Route path="console" element={<Console />} />

                {/* Rotas antigas mantidas por compatibilidade (links já compartilhados) */}
                {/* O Painel antigo mostrava dados de demonstração gravados no navegador. */}
                <Route path="painel" element={<Navigate to="/inicio" replace />} />
                <Route path="periodos" element={<Periodos />} />
                <Route path="periodo/:id" element={<PeriodoDetalhe />} />
                <Route path="conferencia" element={<Conferencia />} />
                <Route path="comprovantes" element={<Comprovantes />} />
                <Route path="cadastros" element={<Cadastros />} />
                <Route path="whatsapp-simulador" element={<WhatsAppSimulador />} />
                <Route path="relatorio-prestacao" element={<RelatorioPrestacao />} />
                <Route path="documentos" element={<Documentos />} />
              </Route>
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
