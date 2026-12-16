import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  CheckSquare,
  Truck,
  ArrowRight,
  Sparkles,
  Info,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PerfilUsuario } from '@/types'

export default function Index() {
  const navigate = useNavigate()
  const { usuarioAtual, trocarPerfil, empresa } = useApp()

  const [email, setEmail] = useState(usuarioAtual.email)
  const [senha, setSenha] = useState('123456')
  const [perfilSelecionado, setPerfilSelecionado] = useState<PerfilUsuario>(usuarioAtual.perfil)

  const handleEntrar = (e: React.FormEvent) => {
    e.preventDefault()
    trocarPerfil(perfilSelecionado)
    if (perfilSelecionado === 'gestor') {
      navigate('/painel')
    } else if (perfilSelecionado === 'conferente') {
      navigate('/conferencia')
    } else {
      navigate('/whatsapp-simulador')
    }
  }

  const entrarComo = (perfil: PerfilUsuario) => {
    trocarPerfil(perfil)
    if (perfil === 'gestor') {
      navigate('/painel')
    } else if (perfil === 'conferente') {
      navigate('/conferencia')
    } else {
      navigate('/whatsapp-simulador')
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#0B1B2B] via-[#0E2439] to-[#08131E] text-white flex flex-col justify-between p-4 sm:p-6 md:p-10">
      {/* Topo com Identificação */}
      <div className="max-w-5xl mx-auto w-full flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20">
            TA
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-amber-400 font-bold">
              Agente de Relatórios de Viagens
            </div>
            <div className="text-xl font-black text-white">
              Transalcool Transportes
              <span className="text-xs font-normal text-slate-400 ml-2">Olinda/PE</span>
            </div>
          </div>
        </div>

        <Badge
          variant="outline"
          className="border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs py-1 px-3"
        >
          <Sparkles className="w-3.5 h-3.5 mr-1.5" />
          Ambiente de Demonstração Interativo
        </Badge>
      </div>

      {/* Conteúdo Central */}
      <div className="max-w-5xl mx-auto w-full py-8 grid lg:grid-cols-12 gap-8 items-center">
        {/* Lado Esquerdo: O que é o projeto e prova dos testes 7.1/7.2 */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/20">
              Para frotas sem telemetria / rastreador
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Substituição digital da{' '}
              <span className="text-amber-400 underline decoration-amber-500/50 underline-offset-4">
                Prestação de Contas
              </span>{' '}
              em papel.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              O motorista interage via WhatsApp (apenas foto, áudio e botão). A conferência humana
              valida os lançamentos, o sistema calcula o acerto com decimais exatos e o gestor
              acompanha tempos de carga e descarga em tempo real.
            </p>
          </div>

          {/* Destaque com os testes comprovados 7.1 e 7.2 */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Cenários de Teste 7.1 e 7.2 Pré-carregados (Transalcool):
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="font-bold text-white block">Teste 7.1: Acerto Financeiro</span>
                <span className="text-slate-400 block">
                  Crédito: R$ 1.050 (Saldo R$ 50 + R$ 600 + R$ 400)
                </span>
                <span className="text-slate-400 block">
                  Abater: R$ 1.060 (Diárias R$ 910 + Despesas R$ 150)
                </span>
                <span className="font-mono font-bold text-rose-400 block">
                  Resultado: -R$ 10,00 (Empresa paga R$ 10,00)
                </span>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="font-bold text-white block">Teste 7.2: Média Analítica</span>
                <span className="text-slate-400 block">KM: 100.000 → 104.200 (4.200 km)</span>
                <span className="text-slate-400 block">Diesel S10 Total: 1.680 Litros</span>
                <span className="font-mono font-bold text-emerald-400 block">
                  Média geral: 2,50 km/L (Tanque cheio)
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Multiempresa por `empresa_id`
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Checklist Saída × Entrada com rastreio de culpa
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              Campos fiscais estruturados (CBS/Reforma)
            </span>
          </div>
        </div>

        {/* Lado Direito: Card de Login e Acesso por Perfil */}
        <div className="lg:col-span-5">
          <Card className="bg-slate-900 border-slate-800 text-white shadow-2xl">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl font-bold text-white">Acessar Sistema</CardTitle>
              <CardDescription className="text-slate-400 text-xs">
                Selecione um dos 3 perfis do piloto ou utilize o login padrão:
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Seletores rápidos dos perfis oficiais */}
              <div className="space-y-2">
                <Label className="text-xs text-slate-300 font-semibold">
                  Entrar direto como um dos perfis:
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant={perfilSelecionado === 'gestor' ? 'default' : 'outline'}
                    className={`h-auto py-2.5 px-2 flex flex-col items-center gap-1 text-xs border-slate-700 ${
                      perfilSelecionado === 'gestor'
                        ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold border-amber-500'
                        : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                    }`}
                    onClick={() => {
                      setPerfilSelecionado('gestor')
                      setEmail('carlos.gestao@transalcool.com.br')
                    }}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Gestor</span>
                  </Button>

                  <Button
                    type="button"
                    variant={perfilSelecionado === 'conferente' ? 'default' : 'outline'}
                    className={`h-auto py-2.5 px-2 flex flex-col items-center gap-1 text-xs border-slate-700 ${
                      perfilSelecionado === 'conferente'
                        ? 'bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold border-cyan-500'
                        : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                    }`}
                    onClick={() => {
                      setPerfilSelecionado('conferente')
                      setEmail('mariana.conferencia@transalcool.com.br')
                    }}
                  >
                    <CheckSquare className="w-4 h-4" />
                    <span>Conferente</span>
                  </Button>

                  <Button
                    type="button"
                    variant={perfilSelecionado === 'motorista' ? 'default' : 'outline'}
                    className={`h-auto py-2.5 px-2 flex flex-col items-center gap-1 text-xs border-slate-700 ${
                      perfilSelecionado === 'motorista'
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold border-emerald-500'
                        : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                    }`}
                    onClick={() => {
                      setPerfilSelecionado('motorista')
                      setEmail('severino.motorista@transalcool.com.br')
                    }}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Motorista</span>
                  </Button>
                </div>
              </div>

              {/* Formulário */}
              <form onSubmit={handleEntrar} className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email" className="text-xs text-slate-300">
                    E-mail institucional
                  </Label>
                  <Input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-slate-950 border-slate-700 text-white text-xs h-9 focus-visible:ring-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-senha" className="text-xs text-slate-300">
                    Senha de acesso
                  </Label>
                  <Input
                    id="login-senha"
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                    className="bg-slate-950 border-slate-700 text-white text-xs h-9 focus-visible:ring-amber-500"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm h-10 shadow-md shadow-amber-500/20"
                >
                  Entrar no Sistema
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </form>

              {/* Atalho rápido para o WhatsApp do motorista */}
              <div className="pt-2 border-t border-slate-800 text-center">
                <Button
                  type="button"
                  variant="link"
                  className="text-xs text-emerald-400 hover:text-emerald-300 p-0 h-auto"
                  onClick={() => entrarComo('motorista')}
                >
                  Ou abra direto o WhatsApp simulado do motorista →
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Rodapé com Informações Legais do Piloto */}
      <footer className="max-w-5xl mx-auto w-full border-t border-slate-800 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div>Transalcool Transportes — Olinda/PE · Piloto sem Telemetria</div>
        <div className="font-mono text-[11px] text-slate-400">
          Identificador Técnico: Agente de Relatórios de Viagens
        </div>
      </footer>
    </div>
  )
}
