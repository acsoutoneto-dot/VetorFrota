import React, { useState } from 'react'
import {
  FolderArchive,
  FileSpreadsheet,
  FileText,
  Image,
  MessageSquare,
  Download,
  ExternalLink,
  ChevronRight,
  Folder,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'

export default function Documentos() {
  const { periodos, diesel, despesas, viagens, mensagensWhatsApp } = useApp()

  const [pastaSelecionada, setPastaSelecionada] = useState<string>('PEA-7A89')

  return (
    <div className="space-y-6">
      {/* Topo Explicativo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Central de Documentos & Drive
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Estrutura tabular em tempo real espelhando o Google Drive / Sheets (Seção 10 do
            briefing).
          </p>
        </div>

        <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-300">
          Sincronização Tabular Contínua
        </Badge>
      </div>

      {/* Alerta de Transição GW / Omie */}
      <div className="p-3 bg-slate-900 text-white rounded-xl text-xs space-y-1">
        <div className="font-bold text-amber-400 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-cyan-400" />
          Ponte até o sistema gerencial próprio (substituto de GW e Omie):
        </div>
        <p className="text-slate-300 leading-relaxed text-[11px]">
          Conforme seção 10: "os dados da planilha devem ser lançados de forma limpa e tabular (uma
          linha por evento, nunca texto livre misturando vários dados), pensando em facilitar uma
          futura migração automática."
        </p>
      </div>

      {/* Estrutura de Pastas e Arquivos */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Lado Esquerdo: Árvore de Diretórios */}
        <Card className="lg:col-span-4 border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FolderArchive className="w-4 h-4 text-amber-500" />
              AGENTE DE RELATÓRIOS DE VIAGENS
            </CardTitle>
            <CardDescription className="text-xs">
              Estrutura hierárquica por placa do cavalo e período:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {/* Raiz */}
            <div className="p-2 rounded bg-slate-100 font-bold text-slate-800 flex items-center gap-2">
              <Folder className="w-4 h-4 text-amber-600" />/ RELATÓRIOS PEA-7A89
            </div>

            <div className="pl-4 space-y-1 pt-1">
              <button
                type="button"
                onClick={() => setPastaSelecionada('PEA-7A89')}
                className={`w-full text-left p-2 rounded flex items-center justify-between text-xs transition-colors ${
                  pastaSelecionada === 'PEA-7A89'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className="w-3.5 h-3.5 text-amber-700" />
                  <span>10.02 - 18.02 (Prestação #1042)</span>
                </div>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            </div>

            <div className="p-2 rounded hover:bg-slate-100 font-bold text-slate-700 flex items-center gap-2 mt-3">
              <Folder className="w-4 h-4 text-amber-600" />/ RELATÓRIOS KLS-4412
            </div>
            <div className="pl-4 space-y-1 pt-1">
              <button
                type="button"
                onClick={() => setPastaSelecionada('KLS-4412')}
                className={`w-full text-left p-2 rounded flex items-center justify-between text-xs transition-colors ${
                  pastaSelecionada === 'KLS-4412'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className="w-3.5 h-3.5 text-amber-700" />
                  <span>17.02 - Em curso (Prestação #1043)</span>
                </div>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Lado Direito: Conteúdo da Pasta Selecionada */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    Pasta Atual:
                  </span>
                  <CardTitle className="text-base font-bold text-slate-900 font-mono">
                    RELATÓRIOS {pastaSelecionada} /{' '}
                    {pastaSelecionada === 'PEA-7A89' ? '10.02-18.02' : '17.02-Em curso'}
                  </CardTitle>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => toast.success('Arquivo exportado!')}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Baixar Pasta Completa (.ZIP)
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Arquivo 1: Planilha Google Sheets Tabular */}
              <div className="p-3.5 rounded-xl border bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      Planilha_Prestacao_Contas_{pastaSelecionada}.xlsx
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Abas: Cabeçalho, Despesas, Adiantamentos, Diárias, Resumo, Diesel, ARLA,
                      Viagens com Horários, Pneus e Checklist.
                    </div>
                  </div>
                </div>

                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  onClick={() => toast.success('Planilha tabular sincronizada!')}
                >
                  Visualizar Tabular
                </Button>
              </div>

              {/* Arquivo 2: Pasta de Comprovantes Originais */}
              <div className="p-3.5 rounded-xl border bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                    <Image className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      /Comprovantes_Originais_Fotos/
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Fotos de notas fiscais, cupons, bombas e odômetros originais enviados pelo
                      motorista no WhatsApp.
                    </div>
                  </div>
                </div>

                <Badge variant="outline" className="text-xs font-mono">
                  {diesel.length + despesas.length} fotos anexas
                </Badge>
              </div>

              {/* Arquivo 3: Log e Transcrição da Conversa */}
              <div className="p-3.5 rounded-xl border bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      Log_Transcricao_WhatsApp_Oficial.txt
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Histórico completo com marcações de data/hora, áudios transcritos e botões
                      clicados.
                    </div>
                  </div>
                </div>

                <Badge variant="outline" className="text-xs font-mono">
                  {mensagensWhatsApp.length} registros
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
