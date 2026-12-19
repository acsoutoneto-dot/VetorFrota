import React, { useState, useRef, useEffect } from 'react'
import { CorrecaoLancamentoDialog, LancamentoParaCorrecao } from './CorrecaoLancamentoDialog'
import {
  Send,
  Mic,
  Camera,
  Paperclip,
  Check,
  CheckCheck,
  Play,
  Square,
  Truck,
  RotateCcw,
  Sparkles,
  Info,
  Phone,
  Video,
  MoreVertical,
  ChevronLeft,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { calcularAcertoPeriodo, formatarMoeda, formatarNumeroBR, formatarKm } from '@/lib/calculos'
import { toast } from 'sonner'
import { MensagemWhatsApp } from '@/types'

// Menu principal com os 14 botões exatos especificados na seção 8:
// "Abrir período · Abasteci (diesel) · ARLA · Gastei · Nova viagem (carga) · Cheguei pra carregar · Saí carregado · Cheguei pra descarregar · Terminei de descarregar · Pneu · Mudar diária · Observação do equipamento · Checklist · Ver meu resumo · Fechar período"
const BOTOES_MENU_PRINCIPAL = [
  'Abrir período',
  'Abasteci (diesel)',
  'ARLA',
  'Gastei',
  'Nova viagem (carga)',
  'Cheguei pra carregar',
  'Saí carregado',
  'Cheguei pra descarregar',
  'Terminei de descarregar',
  'Pneu',
  'Mudar diária',
  'Observação do equipamento',
  'Checklist',
  'Ver meu resumo',
  'Fechar período',
]

export default function WhatsAppSimulador() {
  const {
    periodos,
    motoristas,
    veiculos,
    abrirPeriodo,
    fecharPeriodo,
    adicionarDiesel,
    adicionarArla,
    adicionarDespesa,
    adicionarViagem,
    atualizarHorarioViagem,
    adicionarMovimentacaoPneu,
    salvarChecklist,
    corrigirEConfirmarLancamento,
    mensagensWhatsApp,
    adicionarMensagemWhatsApp,
    usuarioAtual,
    diariasDias,
    despesas,
    diesel,
    arla,
    adiantamentos,
  } = useApp()

  const motoristaSeverino = motoristas.find((m) => m.id === 'mot_01') || motoristas[0]

  // Período aberto do Severino
  const periodoAberto = periodos.find(
    (p) => p.motorista_id === motoristaSeverino.id && p.status === 'aberto',
  )

  const [gravandoAudio, setGravandoAudio] = useState(false)
  const [tempoGravacao, setTempoGravacao] = useState(0)
  const [fluxoAtivo, setFluxoAtivo] = useState<string | null>(null)
  const [etapaFluxo, setEtapaFluxo] = useState<number>(0)
  const [dadosRascunho, setDadosRascunho] = useState<Record<string, unknown>>({})

  // Último lançamento lido da foto, alvo do botão "Corrigir" (diálogo próprio)
  const ultimoLancamentoRef = useRef<LancamentoParaCorrecao | null>(null)
  const [lancamentoParaCorrigir, setLancamentoParaCorrigir] =
    useState<LancamentoParaCorrecao | null>(null)
  const [dialogoCorrecaoAberto, setDialogoCorrecaoAberto] = useState(false)

  const mensagensFimRef = useRef<HTMLDivElement>(null)

  // Rolagem automática para a última mensagem
  useEffect(() => {
    mensagensFimRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensagensWhatsApp])

  // Temporizador de gravação de áudio simulada
  useEffect(() => {
    let intervalo: ReturnType<typeof setInterval>
    if (gravandoAudio) {
      intervalo = setInterval(() => {
        setTempoGravacao((t) => t + 1)
      }, 1000)
    } else {
      setTempoGravacao(0)
    }
    return () => clearInterval(intervalo)
  }, [gravandoAudio])

  const enviarMensagemMotorista = (texto: string) => {
    adicionarMensagemWhatsApp({
      periodo_id: periodoAberto?.id,
      de: 'motorista',
      tipo: 'texto',
      conteudo: texto,
    })
    processarComandoAgente(texto)
  }

  const enviarFotoMotorista = (descricao: string, urlFoto: string) => {
    adicionarMensagemWhatsApp({
      periodo_id: periodoAberto?.id,
      de: 'motorista',
      tipo: 'foto',
      conteudo: descricao,
      foto_url: urlFoto,
    })
    processarFotoAgente(descricao, urlFoto)
  }

  const enviarAudioMotorista = () => {
    setGravandoAudio(false)
    const duracao = tempoGravacao || 3
    adicionarMensagemWhatsApp({
      periodo_id: periodoAberto?.id,
      de: 'motorista',
      tipo: 'audio',
      conteudo: `Áudio gravado (${duracao}s): Informação de voz do motorista`,
    })

    // Resposta do agente em áudio curto (conforme regra da seção 8)
    setTimeout(() => {
      adicionarMensagemWhatsApp({
        periodo_id: periodoAberto?.id,
        de: 'agente',
        tipo: 'audio',
        conteudo:
          'Severino, ouvi seu áudio perfeitamente! Já registrei o relato e passei para o rascunho.',
        opcoes_botoes: ['Está certo', 'Menu principal'],
      })
    }, 1000)
  }

  // =========================================================================
  // MOTOR DE DIÁLOGO E INTERAÇÃO VIA BOTÃO / FOTO / ÁUDIO (SEÇÃO 8)
  // "O motorista só faz 3 coisas — foto, áudio, botão. Ele nunca digita número."
  // =========================================================================
  const processarComandoAgente = (comando: string) => {
    setTimeout(() => {
      switch (comando) {
        case 'Abrir período': {
          if (periodoAberto) {
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo: `Você já possui a Prestação Nº ${periodoAberto.prestacao_numero} aberta com o cavalo ${periodoAberto.cavalo_placa}! Deseja fechar este período antes de abrir um novo?`,
              opcoes_botoes: ['Fechar período', 'Ver meu resumo', 'Menu principal'],
            })
            return
          }

          setFluxoAtivo('abrir_periodo')
          setEtapaFluxo(1)
          adicionarMensagemWhatsApp({
            de: 'agente',
            tipo: 'botoes',
            conteudo: 'Identifiquei seu cadastro Severino! Qual conjunto você vai engatar hoje?',
            opcoes_botoes: ['PEA-7A89 (Volvo FH 540)', 'KLS-4412 (Scania R450)'],
          })
          break
        }

        case 'PEA-7A89 (Volvo FH 540)':
        case 'KLS-4412 (Scania R450)': {
          const placa = comando.split(' ')[0]
          setDadosRascunho((d) => ({ ...d, placa }))
          setEtapaFluxo(2)
          adicionarMensagemWhatsApp({
            de: 'agente',
            tipo: 'botoes',
            conteudo: `Cavalo ${placa} selecionado. O tanque saiu 100% cheio da garagem da Transalcool?`,
            opcoes_botoes: ['Sim, tanque cheio', 'Não, tanque na saída incompleto'],
          })
          break
        }

        case 'Sim, tanque cheio':
        case 'Não, tanque na saída incompleto': {
          const tanqueCheio = comando.includes('Sim')
          const cavaloPlaca = (dadosRascunho.placa as string) || 'PEA-7A89'

          const res = abrirPeriodo({
            motorista_id: motoristaSeverino.id,
            motorista_nome: motoristaSeverino.nome,
            cavalo_placa: cavaloPlaca,
            reboque01_placa: 'RTA-1E23',
            km_saida: 104500,
            tanque_cheio_saida: tanqueCheio,
            saldo_anterior: 0,
          })

          if (res.ok) {
            adicionarMensagemWhatsApp({
              periodo_id: res.periodoId,
              de: 'agente',
              tipo: 'texto',
              conteudo: `Perfeito, Severino! Período aberto com sucesso! Cavalo ${cavaloPlaca} + Tanque RTA-1E23. KM de saída gravado: 104.500 km.`,
            })
            adicionarMensagemWhatsApp({
              periodo_id: res.periodoId,
              de: 'agente',
              tipo: 'botoes',
              conteudo:
                'Como este cavalo acabou de fechar outro período, por favor confirme o Checklist de Entrada antes de iniciar a viagem:',
              opcoes_botoes: ['Fazer Checklist de Entrada agora', 'Mais tarde'],
            })
          }
          break
        }

        case 'Fazer Checklist de Entrada agora':
        case 'Checklist': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'botoes',
            conteudo:
              'Inspecione os itens do cavalo e tanques. Todos os equipamentos obrigatórios estão presentes e conformes?',
            opcoes_botoes: [
              'Tudo conforme (sem faltas)',
              'Falta macaco hidráulico',
              'Estepe furado/desconforme',
            ],
          })
          break
        }

        case 'Tudo conforme (sem faltas)': {
          if (periodoAberto) {
            salvarChecklist({
              empresa_id: periodoAberto.empresa_id,
              periodo_id: periodoAberto.id,
              tipo: 'entrada',
              veiculo_placa: periodoAberto.cavalo_placa,
              data_hora: new Date().toISOString(),
              motorista_id: motoristaSeverino.id,
              motorista_nome: motoristaSeverino.nome,
              itens: [
                {
                  item_config_id: 'chk_01',
                  nome: 'Estepe do Cavalo',
                  status: 'conforme',
                  tipo_veiculo: 'cavalo',
                },
                {
                  item_config_id: 'chk_02',
                  nome: 'Macaco hidráulico',
                  status: 'conforme',
                  tipo_veiculo: 'cavalo',
                },
                {
                  item_config_id: 'chk_03',
                  nome: 'Extintor ABC',
                  status: 'conforme',
                  tipo_veiculo: 'cavalo',
                },
              ],
            })
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo:
                'Checklist de Entrada gravado e comparado com a saída do motorista anterior! Nenhuma divergência encontrada. Boa viagem!',
            })
          }
          break
        }

        case 'Abasteci (diesel)': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'texto',
            conteudo:
              'Envie agora a FOTO da nota/cupom fiscal ou do painel da bomba de diesel para eu ler os dados.',
          })
          break
        }

        case 'ARLA': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'texto',
            conteudo:
              'Envie a FOTO do comprovante de ARLA 32 (lembrete: ARLA nunca soma nos litros de diesel).',
          })
          break
        }

        case 'Gastei': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'botoes',
            conteudo: 'Qual foi o tipo da despesa?',
            opcoes_botoes: [
              'Alimentação',
              'Pedágio',
              'Borracharia',
              'Estacionamento',
              'Manutenção',
            ],
          })
          break
        }

        case 'Alimentação':
        case 'Pedágio':
        case 'Borracharia':
        case 'Estacionamento':
        case 'Manutenção': {
          setDadosRascunho((d) => ({ ...d, categoriaDespesa: comando }))
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'texto',
            conteudo: `Entendido: ${comando}. Por favor, envie a FOTO do comprovante ou grave um ÁUDIO com o valor.`,
          })
          break
        }

        case 'Cheguei pra carregar': {
          if (periodoAberto) {
            atualizarHorarioViagem(
              'viag_aberto_01',
              'chegada_base_carregar',
              new Date().toISOString(),
            )
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo: `Horário de CHEGADA NA BASE registrado: ${new Date().toLocaleTimeString(
                'pt-BR',
              )}. O cronômetro de tempo de carga já está correndo no painel do gestor!`,
            })
          }
          break
        }

        case 'Saí carregado': {
          if (periodoAberto) {
            atualizarHorarioViagem(
              'viag_aberto_01',
              'saida_base_carregado',
              new Date().toISOString(),
            )
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo: `Horário de SAÍDA CARREGADO registrado: ${new Date().toLocaleTimeString(
                'pt-BR',
              )}. Tempo de carga finalizado e enviado ao gestor!`,
            })
          }
          break
        }

        case 'Cheguei pra descarregar': {
          if (periodoAberto) {
            atualizarHorarioViagem(
              'viag_aberto_01',
              'chegada_destino_descarregar',
              new Date().toISOString(),
            )
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo: `CHEGADA NO DESTINO registrada: ${new Date().toLocaleTimeString(
                'pt-BR',
              )}. Tempo de descarga em curso!`,
            })
          }
          break
        }

        case 'Terminei de descarregar': {
          if (periodoAberto) {
            atualizarHorarioViagem(
              'viag_aberto_01',
              'termino_descarregamento',
              new Date().toISOString(),
            )
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo: `TÉRMINO DA DESCARGA registrado: ${new Date().toLocaleTimeString(
                'pt-BR',
              )}. Tanque descarregado com sucesso!`,
            })
          }
          break
        }

        case 'Pneu': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'botoes',
            conteudo: 'Qual o motivo da movimentação de pneu?',
            opcoes_botoes: ['Furo', 'Rodízio', 'Estouro', 'Desgaste'],
          })
          break
        }

        case 'Furo':
        case 'Rodízio':
        case 'Estouro': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'texto',
            conteudo: `Registrando movimentação por ${comando}. Agora mande uma foto do pneu que sai e grave um áudio com o número de fogo do pneu que entra.`,
          })
          break
        }

        case 'Mudar diária': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'botoes',
            conteudo: 'Para qual região você transitou hoje?',
            opcoes_botoes: [
              'Nordeste R$ 70,00',
              'Nordeste Especial R$ 80,00',
              'Sudeste R$ 170,00',
              'Sul R$ 180,00',
            ],
          })
          break
        }

        case 'Ver meu resumo': {
          if (!periodoAberto) {
            adicionarMensagemWhatsApp({
              de: 'agente',
              tipo: 'texto',
              conteudo: 'Você não possui nenhum período de viagens aberto no momento.',
            })
            return
          }

          const adts = adiantamentos.filter((a) => a.periodo_id === periodoAberto.id)
          const diars = diariasDias[periodoAberto.id] || []
          const desps = despesas.filter((d) => d.periodo_id === periodoAberto.id)
          const dsl = diesel.filter((d) => d.periodo_id === periodoAberto.id)
          const arl = arla.filter((a) => a.periodo_id === periodoAberto.id)

          const acerto = calcularAcertoPeriodo({
            periodo: periodoAberto,
            adiantamentos: adts,
            diarias: diars,
            despesas: desps,
            diesel: dsl,
            arla: arl,
          })

          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto.id,
            de: 'agente',
            tipo: 'texto',
            conteudo: `📋 Resumo Provisório da Prestação #${periodoAberto.prestacao_numero}:
• Crédito de Viagem: ${formatarMoeda(acerto.credito_viagem)}
• Diárias acumuladas: ${formatarMoeda(acerto.total_diarias)}
• Despesas lançadas: ${formatarMoeda(acerto.total_despesas)}
• Total a abater: ${formatarMoeda(acerto.total_a_abater)}
------------------------
👉 ${acerto.resultado_texto}`,
            opcoes_botoes: ['Está certo', 'Menu principal'],
          })
          break
        }

        case 'Fechar período': {
          if (!periodoAberto) {
            adicionarMensagemWhatsApp({
              de: 'agente',
              tipo: 'texto',
              conteudo: 'Não há nenhum período aberto para fechar.',
            })
            return
          }

          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto.id,
            de: 'agente',
            tipo: 'botoes',
            conteudo:
              'Para fechar seu período na garagem, por favor informe: o tanque voltou 100% cheio?',
            opcoes_botoes: ['Sim, tanque cheio na chegada', 'Não, tanque incompleto'],
          })
          break
        }

        case 'Sim, tanque cheio na chegada':
        case 'Não, tanque incompleto': {
          if (periodoAberto) {
            fecharPeriodo(periodoAberto.id, {
              km_chegada: periodoAberto.km_saida + 4200,
              tanque_cheio_chegada: comando.includes('Sim'),
            })

            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto.id,
              de: 'agente',
              tipo: 'texto',
              conteudo: `Prestação Nº ${periodoAberto.prestacao_numero} finalizada e enviada para a Fila de Conferência! Excelente retorno à base Transalcool.`,
            })
          }
          break
        }

        case 'Está certo': {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'texto',
            conteudo: 'Confirmado! Dados validados e gravados no período.',
          })
          break
        }

        case 'Corrigir': {
          // Conecta o diálogo de correção ao último lançamento lido da foto
          const alvo = ultimoLancamentoRef.current
          if (!alvo) {
            adicionarMensagemWhatsApp({
              periodo_id: periodoAberto?.id,
              de: 'agente',
              tipo: 'texto',
              conteudo:
                'Não há nenhum lançamento recente da foto para corrigir. Envie o comprovante primeiro.',
            })
            break
          }
          setLancamentoParaCorrigir(alvo)
          setDialogoCorrecaoAberto(true)
          break
        }

        case 'Menu principal':
        default: {
          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'botoes',
            conteudo: 'Olá Severino! Escolha uma opção do menu:',
            opcoes_botoes: BOTOES_MENU_PRINCIPAL.slice(0, 8),
          })
          break
        }
      }
    }, 600)
  }

  // Leitura simulada de foto da nota / cupom fiscal
  const processarFotoAgente = (descricao: string, urlFoto: string) => {
    setTimeout(() => {
      // Sem período aberto o lançamento é RECUSADO: nunca cai em outro período
      // (não existe mais fallback para um id fixo tipo 'per_102').
      if (!periodoAberto) {
        adicionarMensagemWhatsApp({
          de: 'agente',
          tipo: 'botoes',
          conteudo:
            '⚠️ Não foi possível registrar: você não tem nenhuma prestação aberta. Toque em "Abrir período" antes de enviar o comprovante, para o lançamento entrar na prestação certa.',
          opcoes_botoes: ['Abrir período', 'Menu principal'],
        })
        return
      }

      if (descricao.toLowerCase().includes('diesel')) {
        adicionarDiesel({
          periodo_id: periodoAberto.id,
          data: new Date().toISOString().split('T')[0],
          posto_nome: 'Posto Cruzeiro da Mata (BR-101 Escada/PE)',
          km: 104620,
          litros: 350.0,
          valor_total: 2065.0,
          preco_litro: 5.9,
          tanque_cheio: true,
          pago_por: 'empresa',
          cnpj_emitente: '04.123.456/0001-88',
          chave_acesso_nfe: '26250204123456000188550010009988771122334455',
          foto_comprovante: urlFoto,
          origem: 'lido_ia_foto',
          criado_por: motoristaSeverino.nome,
        })

        ultimoLancamentoRef.current = {
          id: `dsl_${Date.now()}`,
          tipo: 'diesel',
          rotulo: 'Diesel S10 — Posto Cruzeiro da Mata, 350 L, R$ 2.065,00, KM 104.620',
          litros: 350.0,
          valor: 2065.0,
          km: 104620,
        }
        setLancamentoParaCorrigir(ultimoLancamentoRef.current)

        // Resposta em áudio do agente (regra da seção 8)
        adicionarMensagemWhatsApp({
          periodo_id: periodoAberto.id,
          de: 'agente',
          tipo: 'audio',
          conteudo:
            'Severino, li seu cupom: Posto Cruzeiro da Mata, 350 Litros de Diesel S10, R$ 2.065,00. CNPJ e Chave da nota capturados com sucesso! Confirma?',
          opcoes_botoes: ['Está certo', 'Corrigir'],
        })
      } else {
        adicionarDespesa({
          periodo_id: periodoAberto.id,
          data: new Date().toISOString().split('T')[0],
          categoria: 'Borracharia',
          descricao: 'Conserto de pneu e calibragem na rodovia',
          valor: 85.0,
          foto_comprovante: urlFoto,
          origem: 'lido_ia_foto',
          criado_por: motoristaSeverino.nome,
        })

        ultimoLancamentoRef.current = {
          id: `desp_${Date.now()}`,
          tipo: 'despesa',
          rotulo: 'Borracharia — R$ 85,00',
          valor: 85.0,
        }
        setLancamentoParaCorrigir(ultimoLancamentoRef.current)

        adicionarMensagemWhatsApp({
          periodo_id: periodoAberto.id,
          de: 'agente',
          tipo: 'audio',
          conteudo:
            'Li seu comprovante de Borracharia no valor de R$ 85,00. Confirma para eu colocar na sua prestação?',
          opcoes_botoes: ['Está certo', 'Corrigir'],
        })
      }
    }, 1000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Aviso Superior Explicando o Simulador */}
      <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-900 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <strong>Regra de Ouro do Motorista:</strong> O motorista só faz 3 coisas:{' '}
            <strong>foto, áudio e botão</strong>. Ele nunca digita números que possam vir de uma
            foto ou botão. Este simulador reproduz fielmente a experiência do motorista no WhatsApp
            oficial.
          </div>
        </div>

        <Badge
          variant="outline"
          className="text-[10px] bg-white border-amber-300 font-mono flex-shrink-0"
        >
          Severino (Transalcool)
        </Badge>
      </div>

      {/* Caixa do WhatsApp */}
      <div className="bg-[#0B141A] rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col h-[75vh] max-h-[800px]">
        {/* Cabeçalho do Chat WhatsApp */}
        <div className="bg-[#202C33] text-white px-4 py-3 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
              TA
            </div>
            <div>
              <div className="font-bold text-sm flex items-center gap-1.5">
                Transalcool — Agente de Viagens
                <Check className="w-3.5 h-3.5 text-cyan-400 inline" />
              </div>
              <div className="text-[11px] text-emerald-400">
                online · assistente oficial sem telemetria
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-300">
            <Phone className="w-4 h-4 cursor-pointer hover:text-white" />
            <Video className="w-4 h-4 cursor-pointer hover:text-white" />
            <MoreVertical className="w-4 h-4 cursor-pointer hover:text-white" />
          </div>
        </div>

        {/* Fundo da Conversa (Padrão WhatsApp escuro) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0B141A] bg-opacity-95">
          {mensagensWhatsApp.map((msg) => {
            const ehMotorista = msg.de === 'motorista'

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${ehMotorista ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3 shadow-md text-xs space-y-2 ${
                    ehMotorista
                      ? 'bg-[#005C4B] text-white rounded-tr-none'
                      : 'bg-[#202C33] text-slate-100 rounded-tl-none border border-slate-800'
                  }`}
                >
                  {/* Foto se houver */}
                  {msg.foto_url && (
                    <div className="rounded-lg overflow-hidden border border-black/20 max-h-48">
                      <img
                        src={msg.foto_url}
                        alt="Comprovante"
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  )}

                  {/* Player de áudio simulado */}
                  {msg.tipo === 'audio' && (
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-black/20">
                      <div className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                      <div className="flex-1 h-1 bg-slate-600 rounded-full overflow-hidden">
                        <div className="w-2/3 h-full bg-emerald-400" />
                      </div>
                      <span className="text-[10px] text-slate-300 font-mono">0:12</span>
                    </div>
                  )}

                  {/* Texto da Mensagem */}
                  <div className="whitespace-pre-line leading-relaxed">{msg.conteudo}</div>

                  {/* Horário e confirmação de leitura */}
                  <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 pt-0.5">
                    <span>
                      {new Date(msg.data_hora).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {ehMotorista && <CheckCheck className="w-3 h-3 text-cyan-400" />}
                  </div>
                </div>

                {/* Opções de Botões de Resposta Rápida do Agente */}
                {!ehMotorista && msg.opcoes_botoes && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[85%]">
                    {msg.opcoes_botoes.map((opcao) => (
                      <button
                        key={opcao}
                        type="button"
                        onClick={() => enviarMensagemMotorista(opcao)}
                        className="px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shadow-sm transition-transform active:scale-95"
                      >
                        {opcao}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          <div ref={mensagensFimRef} />
        </div>

        {/* Barra de Ações Rápidas (Os 14 botões do Menu Oficial) */}
        <div className="bg-[#111B21] px-3 py-2 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto select-none">
          <span className="text-[10px] uppercase font-bold text-slate-500 flex-shrink-0">
            Ações Rápidas:
          </span>
          {BOTOES_MENU_PRINCIPAL.map((btn) => (
            <button
              key={btn}
              type="button"
              onClick={() => enviarMensagemMotorista(btn)}
              className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold whitespace-nowrap border border-slate-700 transition-colors"
            >
              {btn}
            </button>
          ))}
        </div>

        {/* Barra Inferior de Entrada (Foto da Câmera, Áudio e Botão) */}
        <div className="bg-[#202C33] p-3 flex items-center gap-2 border-t border-slate-800">
          {/* Botão Câmera (simula foto de cupom de combustível) */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:text-amber-400 hover:bg-slate-800"
            title="Tirar foto do cupom fiscal ou bomba (câmera)"
            onClick={() => {
              enviarFotoMotorista(
                'Foto do cupom fiscal de diesel S10 - Posto Cruzeiro da Mata',
                'https://img.usecurling.com/p/800/600?q=fuel+station+receipt&color=yellow',
              )
            }}
          >
            <Camera className="w-5 h-5" />
          </Button>

          {/* Botão Anexo (simula foto de despesa diversa) */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:text-amber-400 hover:bg-slate-800"
            title="Enviar foto de comprovante de borracharia/despesa"
            onClick={() => {
              enviarFotoMotorista(
                'Foto da nota fiscal de serviço de borracharia',
                'https://img.usecurling.com/p/800/600?q=receipt+paper&color=gray',
              )
            }}
          >
            <Paperclip className="w-5 h-5" />
          </Button>

          {/* Campo de status de áudio ou texto de apoio */}
          <div className="flex-1 bg-[#2A3942] text-slate-300 rounded-lg px-3 py-2 text-xs flex items-center justify-between">
            {gravandoAudio ? (
              <span className="text-red-400 font-mono flex items-center gap-2 animate-pulse font-bold">
                <Mic className="w-4 h-4" />
                Gravando áudio de voz... ({tempoGravacao}s)
              </span>
            ) : (
              <span className="text-slate-400 italic">
                Regra: Use os botões acima, a câmera ou o microfone ao lado →
              </span>
            )}
          </div>

          {/* Botão Microfone / Gravar Áudio */}
          {gravandoAudio ? (
            <Button
              type="button"
              className="bg-red-600 hover:bg-red-700 text-white rounded-full w-10 h-10 p-0 shadow-lg"
              onClick={enviarAudioMotorista}
              title="Finalizar gravação e enviar áudio"
            >
              <Square className="w-4 h-4 fill-current" />
            </Button>
          ) : (
            <Button
              type="button"
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full w-10 h-10 p-0 shadow-lg"
              onClick={() => setGravandoAudio(true)}
              title="Gravar áudio com a posição do pneu ou valor"
            >
              <Mic className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Diálogo de correção do último lançamento lido da foto (botão Corrigir) */}
      <CorrecaoLancamentoDialog
        aberto={dialogoCorrecaoAberto}
        lancamento={lancamentoParaCorrigir}
        onFechar={() => {
          setDialogoCorrecaoAberto(false)
          setLancamentoParaCorrigir(null)
        }}
        onConfirmar={(id, tipo, valores, diff) => {
          // Acha o item REAL gravado no estado pelo id do tipo (o id gerado no
          // envio da foto pode divergir por 1 ms do criado no contexto).
          const lista = tipo === 'diesel' ? diesel : despesas
          const item = [...lista]
            .filter((x) => x.origem === 'lido_ia_foto' && x.periodo_id === periodoAberto?.id)
            .sort((a, b) => (b.criado_em > a.criado_em ? 1 : -1))[0]

          if (!item) {
            toast.error('Lançamento não encontrado para corrigir.')
            return
          }

          corrigirEConfirmarLancamento(tipo, item.id, valores, diff)
          ultimoLancamentoRef.current = null

          adicionarMensagemWhatsApp({
            periodo_id: periodoAberto?.id,
            de: 'agente',
            tipo: 'texto',
            conteudo: `Correção enviada para a fila de conferência do gestor (${diff}). Obrigado, Severino!`,
          })
        }}
      />
    </div>
  )
}
