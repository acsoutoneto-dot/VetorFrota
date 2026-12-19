// Contexto Global e Store do Agente de Relatórios de Viagens
// Gerencia dados com persistência em localStorage e permite reset para dados de demonstração

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import {
  Usuario,
  Empresa,
  Motorista,
  Veiculo,
  DiariaTabela,
  CategoriaDespesa,
  TipoAdiantamento,
  MotivoMovimentacaoPneu,
  PostoCombustivel,
  Pneu,
  ItemChecklistConfig,
  PeriodoViagens,
  ViagemCarga,
  AbastecimentoDiesel,
  AbastecimentoArla,
  DespesaManutencao,
  Adiantamento,
  DiariaDia,
  MovimentacaoPneuLancamento,
  ChecklistRegistro,
  MensagemWhatsApp,
  AuditoriaRegistro,
  PerfilUsuario,
} from '@/types'
import {
  EMPRESA_DEMO,
  USUARIOS_DEMO,
  MOTORISTAS_DEMO,
  VEICULOS_DEMO,
  DIARIAS_TABELA_DEMO,
  CATEGORIAS_DESPESA_DEMO,
  TIPOS_ADIANTAMENTO_DEMO,
  MOTIVOS_MOV_PNEU_DEMO,
  POSTOS_DEMO,
  PNEUS_DEMO,
  ITENS_CHECKLIST_CONFIG_DEMO,
  PERIODO_TESTE_DEMO,
  ADIANTAMENTOS_TESTE_DEMO,
  DIARIAS_TESTE_DEMO,
  DESPESAS_TESTE_DEMO,
  DIESEL_TESTE_DEMO,
  ARLA_TESTE_DEMO,
  VIAGENS_TESTE_DEMO,
  PERIODO_ABERTO_DEMO,
  ADIANTAMENTOS_ABERTO_DEMO,
  DIARIAS_ABERTO_DEMO,
  DESPESAS_ABERTO_DEMO,
  DIESEL_ABERTO_DEMO,
  VIAGENS_ABERTO_DEMO,
  MOVIMENTACOES_PNEU_DEMO,
  CHECKLIST_SAIDA_ANTERIOR_DEMO,
  CHECKLIST_ENTRADA_NOVO_DEMO,
  MENSAGENS_WHATSAPP_DEMO,
} from '@/lib/dados-demo'

const STORAGE_KEY = 'agente_viagens_store_v1'

interface AppState {
  usuarioAtual: Usuario
  empresa: Empresa
  motoristas: Motorista[]
  veiculos: Veiculo[]
  diariasTabela: DiariaTabela[]
  categoriasDespesa: CategoriaDespesa[]
  tiposAdiantamento: TipoAdiantamento[]
  motivosMovPneu: MotivoMovimentacaoPneu[]
  postos: PostoCombustivel[]
  pneus: Pneu[]
  itensChecklistConfig: ItemChecklistConfig[]
  periodos: PeriodoViagens[]
  viagens: ViagemCarga[]
  diesel: AbastecimentoDiesel[]
  arla: AbastecimentoArla[]
  despesas: DespesaManutencao[]
  adiantamentos: Adiantamento[]
  diariasDias: Record<string, DiariaDia[]> // periodo_id -> DiariaDia[]
  movimentacoesPneu: MovimentacaoPneuLancamento[]
  checklists: ChecklistRegistro[]
  mensagensWhatsApp: MensagemWhatsApp[]
  auditoria: AuditoriaRegistro[]
  modoDemonstracao: boolean
}

interface AppContextType extends AppState {
  setUsuarioAtual: (usuario: Usuario) => void
  trocarPerfil: (perfil: PerfilUsuario) => void
  resetarParaDemo: () => void

  // Cadastros
  atualizarEmpresa: (empresa: Partial<Empresa>) => void
  adicionarMotorista: (m: Omit<Motorista, 'id' | 'empresa_id'>) => void
  atualizarMotorista: (id: string, m: Partial<Motorista>) => void
  adicionarVeiculo: (v: Omit<Veiculo, 'id' | 'empresa_id'>) => void
  atualizarVeiculo: (id: string, v: Partial<Veiculo>) => void
  adicionarDiariaTabela: (d: Omit<DiariaTabela, 'id' | 'empresa_id'>) => void
  atualizarDiariaTabela: (id: string, d: Partial<DiariaTabela>) => void
  adicionarCategoriaDespesa: (nome: string) => void
  adicionarPneu: (p: Omit<Pneu, 'id' | 'empresa_id' | 'data_ultima_movimentacao'>) => void
  atualizarPneu: (id: string, p: Partial<Pneu>) => void
  adicionarItemChecklistConfig: (item: Omit<ItemChecklistConfig, 'id' | 'empresa_id'>) => void
  atualizarItemChecklistConfig: (id: string, item: Partial<ItemChecklistConfig>) => void

  // Períodos e Fechamento
  abrirPeriodo: (dados: {
    motorista_id: string
    motorista_nome: string
    cavalo_placa: string
    reboque01_placa?: string
    reboque02_placa?: string
    km_saida: number
    tanque_cheio_saida: boolean
    saldo_anterior?: number
  }) => { ok: boolean; periodoId?: string; erro?: string }
  fecharPeriodo: (
    periodoId: string,
    dados: {
      km_chegada: number
      tanque_cheio_chegada: boolean
      ressalvas?: string
    },
  ) => { ok: boolean; erro?: string }
  reabrirPeriodo: (periodoId: string, motivo: string) => { ok: boolean; erro?: string }

  // Conferência Humana
  confirmarLancamento: (tipo: 'diesel' | 'arla' | 'despesa' | 'viagem' | 'pneu', id: string) => void
  corrigirEConfirmarLancamento: (
    tipo: 'diesel' | 'arla' | 'despesa' | 'viagem' | 'pneu',
    id: string,
    valoresNovos: Record<string, unknown>,
    descricaoDiff: string,
  ) => void

  // Lançamentos manuais ou via simulador
  adicionarDiesel: (d: Omit<AbastecimentoDiesel, 'id' | 'criado_em' | 'situacao'>) => void
  adicionarArla: (a: Omit<AbastecimentoArla, 'id' | 'criado_em' | 'situacao'>) => void
  adicionarDespesa: (d: Omit<DespesaManutencao, 'id' | 'criado_em' | 'situacao'>) => void
  adicionarAdiantamento: (a: Omit<Adiantamento, 'id' | 'criado_em' | 'situacao'>) => void
  adicionarViagem: (v: Omit<ViagemCarga, 'id' | 'criado_em' | 'situacao'>) => void
  atualizarHorarioViagem: (
    viagemId: string,
    campo:
      | 'chegada_base_carregar'
      | 'saida_base_carregado'
      | 'chegada_destino_descarregar'
      | 'termino_descarregamento',
    dataHora: string,
  ) => void
  atualizarDiariasPeriodo: (periodoId: string, dias: DiariaDia[]) => void
  salvarChecklist: (checklist: Omit<ChecklistRegistro, 'id'>) => ChecklistRegistro
  adicionarMensagemWhatsApp: (msg: Omit<MensagemWhatsApp, 'id' | 'data_hora'>) => void
  adicionarMovimentacaoPneu: (
    mov: Omit<MovimentacaoPneuLancamento, 'id' | 'criado_em' | 'situacao'>,
  ) => void

  // Helpers de contagem
  totalAConferir: number
  totalAlertas: number
}

const AppContext = createContext<AppContextType | null>(null)

function getEstadoInicial(): AppState {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY)
    if (salvo) {
      return JSON.parse(salvo)
    }
  } catch {
    // fallback
  }

  // Estado demo padrão
  const diariasMap: Record<string, DiariaDia[]> = {
    per_101: DIARIAS_TESTE_DEMO,
    per_102: DIARIAS_ABERTO_DEMO,
  }

  return {
    usuarioAtual: USUARIOS_DEMO[0], // Gestor por padrão
    empresa: EMPRESA_DEMO,
    motoristas: MOTORISTAS_DEMO,
    veiculos: VEICULOS_DEMO,
    diariasTabela: DIARIAS_TABELA_DEMO,
    categoriasDespesa: CATEGORIAS_DESPESA_DEMO,
    tiposAdiantamento: TIPOS_ADIANTAMENTO_DEMO,
    motivosMovPneu: MOTIVOS_MOV_PNEU_DEMO,
    postos: POSTOS_DEMO,
    pneus: PNEUS_DEMO,
    itensChecklistConfig: ITENS_CHECKLIST_CONFIG_DEMO,
    periodos: [PERIODO_TESTE_DEMO, PERIODO_ABERTO_DEMO],
    viagens: [...VIAGENS_TESTE_DEMO, ...VIAGENS_ABERTO_DEMO],
    diesel: [...DIESEL_TESTE_DEMO, ...DIESEL_ABERTO_DEMO],
    arla: [...ARLA_TESTE_DEMO],
    despesas: [...DESPESAS_TESTE_DEMO, ...DESPESAS_ABERTO_DEMO],
    adiantamentos: [...ADIANTAMENTOS_TESTE_DEMO, ...ADIANTAMENTOS_ABERTO_DEMO],
    diariasDias: diariasMap,
    movimentacoesPneu: [...MOVIMENTACOES_PNEU_DEMO],
    checklists: [CHECKLIST_SAIDA_ANTERIOR_DEMO, CHECKLIST_ENTRADA_NOVO_DEMO],
    mensagensWhatsApp: [...MENSAGENS_WHATSAPP_DEMO],
    auditoria: [],
    modoDemonstracao: true,
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(getEstadoInicial)

  // Salvar no localStorage a cada alteração
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore
    }
  }, [state])

  const setUsuarioAtual = useCallback((usuario: Usuario) => {
    setState((prev) => ({ ...prev, usuarioAtual: usuario }))
  }, [])

  const trocarPerfil = useCallback((perfil: PerfilUsuario) => {
    setState((prev) => {
      const u = USUARIOS_DEMO.find((u) => u.perfil === perfil) || prev.usuarioAtual
      return {
        ...prev,
        usuarioAtual: {
          ...u,
          perfil,
        },
      }
    })
  }, [])

  const resetarParaDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setState(getEstadoInicial())
  }, [])

  // Cadastros
  const atualizarEmpresa = useCallback((dados: Partial<Empresa>) => {
    setState((prev) => ({
      ...prev,
      empresa: { ...prev.empresa, ...dados },
    }))
  }, [])

  const adicionarMotorista = useCallback((m: Omit<Motorista, 'id' | 'empresa_id'>) => {
    setState((prev) => {
      const novo: Motorista = {
        ...m,
        id: `mot_${Date.now()}`,
        empresa_id: prev.empresa.id,
      }
      return { ...prev, motoristas: [...prev.motoristas, novo] }
    })
  }, [])

  const atualizarMotorista = useCallback((id: string, m: Partial<Motorista>) => {
    setState((prev) => ({
      ...prev,
      motoristas: prev.motoristas.map((item) => (item.id === id ? { ...item, ...m } : item)),
    }))
  }, [])

  const adicionarVeiculo = useCallback((v: Omit<Veiculo, 'id' | 'empresa_id'>) => {
    setState((prev) => {
      const novo: Veiculo = {
        ...v,
        id: `veic_${Date.now()}`,
        empresa_id: prev.empresa.id,
      }
      return { ...prev, veiculos: [...prev.veiculos, novo] }
    })
  }, [])

  const atualizarVeiculo = useCallback((id: string, v: Partial<Veiculo>) => {
    setState((prev) => ({
      ...prev,
      veiculos: prev.veiculos.map((item) => (item.id === id ? { ...item, ...v } : item)),
    }))
  }, [])

  const adicionarDiariaTabela = useCallback((d: Omit<DiariaTabela, 'id' | 'empresa_id'>) => {
    setState((prev) => {
      const nova: DiariaTabela = {
        ...d,
        id: `diaria_${Date.now()}`,
        empresa_id: prev.empresa.id,
      }
      return { ...prev, diariasTabela: [...prev.diariasTabela, nova] }
    })
  }, [])

  const atualizarDiariaTabela = useCallback((id: string, d: Partial<DiariaTabela>) => {
    setState((prev) => ({
      ...prev,
      diariasTabela: prev.diariasTabela.map((item) => (item.id === id ? { ...item, ...d } : item)),
    }))
  }, [])

  const adicionarCategoriaDespesa = useCallback((nome: string) => {
    setState((prev) => ({
      ...prev,
      categoriasDespesa: [
        ...prev.categoriasDespesa,
        { id: `cat_${Date.now()}`, empresa_id: prev.empresa.id, nome },
      ],
    }))
  }, [])

  const adicionarPneu = useCallback(
    (p: Omit<Pneu, 'id' | 'empresa_id' | 'data_ultima_movimentacao'>) => {
      setState((prev) => {
        const novo: Pneu = {
          ...p,
          id: `pneu_${Date.now()}`,
          empresa_id: prev.empresa.id,
          data_ultima_movimentacao: new Date().toISOString().split('T')[0],
        }
        return { ...prev, pneus: [...prev.pneus, novo] }
      })
    },
    [],
  )

  const atualizarPneu = useCallback((id: string, p: Partial<Pneu>) => {
    setState((prev) => ({
      ...prev,
      pneus: prev.pneus.map((item) => (item.id === id ? { ...item, ...p } : item)),
    }))
  }, [])

  const adicionarItemChecklistConfig = useCallback(
    (item: Omit<ItemChecklistConfig, 'id' | 'empresa_id'>) => {
      setState((prev) => ({
        ...prev,
        itensChecklistConfig: [
          ...prev.itensChecklistConfig,
          { ...item, id: `chk_cfg_${Date.now()}`, empresa_id: prev.empresa.id },
        ],
      }))
    },
    [],
  )

  const atualizarItemChecklistConfig = useCallback(
    (id: string, item: Partial<ItemChecklistConfig>) => {
      setState((prev) => ({
        ...prev,
        itensChecklistConfig: prev.itensChecklistConfig.map((it) =>
          it.id === id ? { ...it, ...item } : it,
        ),
      }))
    },
    [],
  )

  // Períodos e Regras de Negócio
  const abrirPeriodo = useCallback(
    (dados: {
      motorista_id: string
      motorista_nome: string
      cavalo_placa: string
      reboque01_placa?: string
      reboque02_placa?: string
      km_saida: number
      tanque_cheio_saida: boolean
      saldo_anterior?: number
    }) => {
      // Regra 1: Um motorista só pode ter um período Aberto por vez
      const motoristaTemAberto = state.periodos.some(
        (p) => p.motorista_id === dados.motorista_id && p.status === 'aberto',
      )
      if (motoristaTemAberto) {
        return {
          ok: false,
          erro: 'Este motorista já possui um período de viagens em aberto. Feche o anterior antes de abrir um novo.',
        }
      }

      // Regra 2: Um conjunto (mesmo cavalo) só pode ter um período Aberto por vez
      const cavaloTemAberto = state.periodos.some(
        (p) => p.cavalo_placa === dados.cavalo_placa && p.status === 'aberto',
      )
      if (cavaloTemAberto) {
        return {
          ok: false,
          erro: `O cavalo mecânico ${dados.cavalo_placa} já possui um período de viagens em aberto. Feche o período atual daquele veículo primeiro.`,
        }
      }

      // Regra 3: um reboque (01 ou 02) não pode estar em dois períodos abertos ao
      // mesmo tempo — ele compõe um único conjunto por vez
      const reboqueDuplicado = [dados.reboque01_placa, dados.reboque02_placa].filter(Boolean)
      const abertos = state.periodos.filter((p) => p.status === 'aberto')
      for (const placa of reboqueDuplicado) {
        const conflito = abertos.find(
          (p) =>
            p.reboque01_placa === placa || p.reboque02_placa === placa || p.cavalo_placa === placa,
        )
        if (conflito) {
          return {
            ok: false,
            erro: `O reboque ${placa} já está no período aberto #${conflito.prestacao_numero} (cavalo ${conflito.cavalo_placa}). Um reboque não pode estar em dois períodos abertos ao mesmo tempo.`,
          }
        }
      }

      const novoPeriodoId = `per_${Date.now()}`
      const novoSequencial =
        Math.max(1000, ...state.periodos.map((p) => p.prestacao_numero || 1000)) + 1

      const novo: PeriodoViagens = {
        id: novoPeriodoId,
        empresa_id: state.empresa.id,
        prestacao_numero: novoSequencial,
        motorista_id: dados.motorista_id,
        motorista_nome: dados.motorista_nome,
        cavalo_placa: dados.cavalo_placa,
        reboque01_placa: dados.reboque01_placa,
        reboque02_placa: dados.reboque02_placa,
        data_hora_inicial: new Date().toISOString(),
        km_saida: dados.km_saida,
        tanque_cheio_saida: dados.tanque_cheio_saida,
        saldo_anterior: dados.saldo_anterior || 0,
        status: 'aberto',
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      }

      setState((prev) => ({
        ...prev,
        periodos: [novo, ...prev.periodos],
      }))

      return { ok: true, periodoId: novoPeriodoId }
    },
    [state.periodos, state.empresa.id],
  )

  const fecharPeriodo = useCallback(
    (
      periodoId: string,
      dados: { km_chegada: number; tanque_cheio_chegada: boolean; ressalvas?: string },
    ) => {
      setState((prev) => {
        const periodo = prev.periodos.find((p) => p.id === periodoId)
        if (!periodo) return prev

        const atualizado: PeriodoViagens = {
          ...periodo,
          km_chegada: dados.km_chegada,
          tanque_cheio_chegada: dados.tanque_cheio_chegada,
          data_hora_final: new Date().toISOString(),
          status: 'em_conferencia', // Envia para conferência antes de fechar 100%
          ressalva_fechamento: dados.ressalvas,
          fechado_com_ressalvas: Boolean(dados.ressalvas),
          atualizado_em: new Date().toISOString(),
        }

        return {
          ...prev,
          periodos: prev.periodos.map((p) => (p.id === periodoId ? atualizado : p)),
        }
      })
      return { ok: true }
    },
    [],
  )

  const reabrirPeriodo = useCallback(
    (periodoId: string, motivo: string) => {
      if (state.usuarioAtual.perfil !== 'gestor') {
        return { ok: false, erro: 'Apenas o perfil Gestor pode reabrir um período fechado.' }
      }
      if (!motivo || motivo.trim().length < 5) {
        return { ok: false, erro: 'Informe o motivo detalhado para a reabertura do período.' }
      }

      setState((prev) => {
        const periodo = prev.periodos.find((p) => p.id === periodoId)
        if (!periodo) return prev

        const atualizado: PeriodoViagens = {
          ...periodo,
          status: 'aberto',
          reaberto_por: prev.usuarioAtual.nome,
          reaberto_motivo: motivo,
          reaberto_em: new Date().toISOString(),
          atualizado_em: new Date().toISOString(),
        }

        const audit: AuditoriaRegistro = {
          id: `aud_${Date.now()}`,
          empresa_id: prev.empresa.id,
          tabela: 'periodos',
          registro_id: periodoId,
          campo: 'status',
          valor_anterior: 'fechado',
          valor_novo: `aberto (Motivo: ${motivo})`,
          alterado_por: prev.usuarioAtual.nome,
          alterado_em: new Date().toISOString(),
        }

        return {
          ...prev,
          periodos: prev.periodos.map((p) => (p.id === periodoId ? atualizado : p)),
          auditoria: [audit, ...prev.auditoria],
        }
      })

      return { ok: true }
    },
    [state.usuarioAtual],
  )

  // Conferência Humana
  const confirmarLancamento = useCallback(
    (tipo: 'diesel' | 'arla' | 'despesa' | 'viagem' | 'pneu', id: string) => {
      setState((prev) => {
        const agora = new Date().toISOString()
        const conferenteNome = prev.usuarioAtual.nome

        if (tipo === 'diesel') {
          return {
            ...prev,
            diesel: prev.diesel.map((d) =>
              d.id === id
                ? {
                    ...d,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: false,
                  }
                : d,
            ),
          }
        }
        if (tipo === 'arla') {
          return {
            ...prev,
            arla: prev.arla.map((a) =>
              a.id === id
                ? {
                    ...a,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: false,
                  }
                : a,
            ),
          }
        }
        if (tipo === 'despesa') {
          return {
            ...prev,
            despesas: prev.despesas.map((dp) =>
              dp.id === id
                ? {
                    ...dp,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: false,
                  }
                : dp,
            ),
          }
        }
        if (tipo === 'viagem') {
          return {
            ...prev,
            viagens: prev.viagens.map((v) =>
              v.id === id
                ? {
                    ...v,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: false,
                  }
                : v,
            ),
          }
        }
        if (tipo === 'pneu') {
          return {
            ...prev,
            movimentacoesPneu: prev.movimentacoesPneu.map((m) =>
              m.id === id
                ? {
                    ...m,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                  }
                : m,
            ),
          }
        }
        return prev
      })
    },
    [],
  )

  const corrigirEConfirmarLancamento = useCallback(
    (
      tipo: 'diesel' | 'arla' | 'despesa' | 'viagem' | 'pneu',
      id: string,
      valoresNovos: Record<string, unknown>,
      descricaoDiff: string,
    ) => {
      setState((prev) => {
        const agora = new Date().toISOString()
        const conferenteNome = prev.usuarioAtual.nome

        if (tipo === 'diesel') {
          return {
            ...prev,
            diesel: prev.diesel.map((d) =>
              d.id === id
                ? {
                    ...d,
                    ...valoresNovos,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: true,
                    diff_conferencia: descricaoDiff,
                  }
                : d,
            ),
          }
        }
        if (tipo === 'despesa') {
          return {
            ...prev,
            despesas: prev.despesas.map((dp) =>
              dp.id === id
                ? {
                    ...dp,
                    ...valoresNovos,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: true,
                    diff_conferencia: descricaoDiff,
                  }
                : dp,
            ),
          }
        }
        if (tipo === 'viagem') {
          return {
            ...prev,
            viagens: prev.viagens.map((v) =>
              v.id === id
                ? {
                    ...v,
                    ...valoresNovos,
                    situacao: 'conferido',
                    conferido_por: conferenteNome,
                    conferido_em: agora,
                    editado_na_conferencia: true,
                    diff_conferencia: descricaoDiff,
                  }
                : v,
            ),
          }
        }
        return prev
      })
    },
    [],
  )

  // Lançamentos
  const adicionarDiesel = useCallback(
    (d: Omit<AbastecimentoDiesel, 'id' | 'criado_em' | 'situacao'>) => {
      setState((prev) => {
        const novo: AbastecimentoDiesel = {
          ...d,
          id: `dsl_${Date.now()}`,
          situacao: 'a_conferir',
          criado_em: new Date().toISOString(),
        }
        // Auto-adicionar posto se não existir
        const postoExiste = prev.postos.some(
          (p) => p.nome.toLowerCase() === d.posto_nome.toLowerCase(),
        )
        const novosPostos = postoExiste
          ? prev.postos
          : [
              ...prev.postos,
              {
                id: `posto_${Date.now()}`,
                empresa_id: prev.empresa.id,
                nome: d.posto_nome,
                conveniado: false,
              },
            ]

        return {
          ...prev,
          diesel: [novo, ...prev.diesel],
          postos: novosPostos,
        }
      })
    },
    [],
  )

  const adicionarArla = useCallback(
    (a: Omit<AbastecimentoArla, 'id' | 'criado_em' | 'situacao'>) => {
      setState((prev) => {
        const novo: AbastecimentoArla = {
          ...a,
          id: `arla_${Date.now()}`,
          situacao: 'a_conferir',
          criado_em: new Date().toISOString(),
        }
        return { ...prev, arla: [novo, ...prev.arla] }
      })
    },
    [],
  )

  const adicionarDespesa = useCallback(
    (d: Omit<DespesaManutencao, 'id' | 'criado_em' | 'situacao'>) => {
      setState((prev) => {
        const novo: DespesaManutencao = {
          ...d,
          id: `desp_${Date.now()}`,
          situacao: 'a_conferir',
          criado_em: new Date().toISOString(),
        }
        return { ...prev, despesas: [novo, ...prev.despesas] }
      })
    },
    [],
  )

  const adicionarAdiantamento = useCallback(
    (a: Omit<Adiantamento, 'id' | 'criado_em' | 'situacao'>) => {
      setState((prev) => {
        const novo: Adiantamento = {
          ...a,
          id: `adt_${Date.now()}`,
          situacao: 'conferido',
          criado_em: new Date().toISOString(),
          conferido_por: prev.usuarioAtual.nome,
          conferido_em: new Date().toISOString(),
        }
        return { ...prev, adiantamentos: [novo, ...prev.adiantamentos] }
      })
    },
    [],
  )

  const adicionarViagem = useCallback((v: Omit<ViagemCarga, 'id' | 'criado_em' | 'situacao'>) => {
    setState((prev) => {
      const novo: ViagemCarga = {
        ...v,
        id: `viag_${Date.now()}`,
        situacao: 'a_conferir',
        criado_em: new Date().toISOString(),
      }
      return { ...prev, viagens: [novo, ...prev.viagens] }
    })
  }, [])

  const atualizarHorarioViagem = useCallback(
    (
      viagemId: string,
      campo:
        | 'chegada_base_carregar'
        | 'saida_base_carregado'
        | 'chegada_destino_descarregar'
        | 'termino_descarregamento',
      dataHora: string,
    ) => {
      setState((prev) => ({
        ...prev,
        viagens: prev.viagens.map((v) => (v.id === viagemId ? { ...v, [campo]: dataHora } : v)),
      }))
    },
    [],
  )

  const atualizarDiariasPeriodo = useCallback((periodoId: string, dias: DiariaDia[]) => {
    setState((prev) => ({
      ...prev,
      diariasDias: {
        ...prev.diariasDias,
        [periodoId]: dias,
      },
    }))
  }, [])

  const salvarChecklist = useCallback(
    (checklistData: Omit<ChecklistRegistro, 'id'>): ChecklistRegistro => {
      const novoId = `chk_${Date.now()}`
      let divergencias: ChecklistRegistro['divergencias_detectadas'] = []

      // Se for checklist de entrada, comparar com o último checklist de saída daquele mesmo cavalo mecânico
      if (checklistData.tipo === 'entrada') {
        const ultimoSaida = state.checklists
          .filter((c) => c.veiculo_placa === checklistData.veiculo_placa && c.tipo === 'saida')
          .sort((a, b) => new Date(b.data_hora).getTime() - new Date(a.data_hora).getTime())[0]

        if (ultimoSaida) {
          divergencias = []
          for (const itemEntrada of checklistData.itens) {
            const itemSaida = ultimoSaida.itens.find((i) => i.nome === itemEntrada.nome)
            if (itemSaida && itemSaida.status !== itemEntrada.status) {
              divergencias.push({
                item_nome: itemEntrada.nome,
                status_saida: itemSaida.status,
                status_entrada: itemEntrada.status,
                observacao_saida: itemSaida.observacao,
                observacao_entrada: itemEntrada.observacao,
                motorista_saida: ultimoSaida.motorista_nome,
                motorista_entrada: checklistData.motorista_nome,
              })
            }
          }
        }
      }

      const registro: ChecklistRegistro = {
        ...checklistData,
        id: novoId,
        divergencias_detectadas: divergencias.length > 0 ? divergencias : undefined,
      }

      setState((prev) => ({
        ...prev,
        checklists: [registro, ...prev.checklists],
        // Vincular ao período
        periodos: prev.periodos.map((p) => {
          if (p.id === checklistData.periodo_id) {
            return {
              ...p,
              checklist_saida_id: checklistData.tipo === 'saida' ? novoId : p.checklist_saida_id,
              checklist_entrada_id:
                checklistData.tipo === 'entrada' ? novoId : p.checklist_entrada_id,
            }
          }
          return p
        }),
      }))

      return registro
    },
    [state.checklists],
  )

  const adicionarMensagemWhatsApp = useCallback(
    (msg: Omit<MensagemWhatsApp, 'id' | 'data_hora'>) => {
      setState((prev) => ({
        ...prev,
        mensagensWhatsApp: [
          ...prev.mensagensWhatsApp,
          {
            ...msg,
            id: `msg_${Date.now()}`,
            data_hora: new Date().toISOString(),
          },
        ],
      }))
    },
    [],
  )

  const adicionarMovimentacaoPneu = useCallback(
    (mov: Omit<MovimentacaoPneuLancamento, 'id' | 'criado_em' | 'situacao'>) => {
      setState((prev) => {
        // Verificar se pneu existe no cadastro
        const pneuExiste = prev.pneus.some((p) => p.numero_fogo === mov.numero_fogo)
        const novo: MovimentacaoPneuLancamento = {
          ...mov,
          id: `mov_pneu_${Date.now()}`,
          pneu_cadastrado: pneuExiste,
          situacao: 'a_conferir',
          criado_em: new Date().toISOString(),
        }

        // Se pneu existir, atualizar localização atual do pneu
        let pneusAtualizados = prev.pneus
        if (pneuExiste) {
          pneusAtualizados = prev.pneus.map((p) => {
            if (p.numero_fogo === mov.numero_fogo) {
              return {
                ...p,
                veiculo_placa: mov.placa_atual,
                posicao_atual: mov.posicao_atual,
                data_ultima_movimentacao: new Date().toISOString().split('T')[0],
              }
            }
            return p
          })
        }

        return {
          ...prev,
          pneus: pneusAtualizados,
          movimentacoesPneu: [novo, ...prev.movimentacoesPneu],
        }
      })
    },
    [],
  )

  // Totalizadores
  const totalAConferir = useMemo(() => {
    const dieselCount = state.diesel.filter((d) => d.situacao === 'a_conferir').length
    const arlaCount = state.arla.filter((a) => a.situacao === 'a_conferir').length
    const despesasCount = state.despesas.filter((d) => d.situacao === 'a_conferir').length
    const viagensCount = state.viagens.filter((v) => v.situacao === 'a_conferir').length
    const pneusCount = state.movimentacoesPneu.filter((m) => m.situacao === 'a_conferir').length
    return dieselCount + arlaCount + despesasCount + viagensCount + pneusCount
  }, [state.diesel, state.arla, state.despesas, state.viagens, state.movimentacoesPneu])

  const totalAlertas = useMemo(() => {
    let alertas = 0
    // Combustível pago pelo motorista
    alertas += state.diesel.filter((d) => d.pago_por === 'motorista').length
    // Lançamentos sem foto
    alertas += state.despesas.filter((d) => !d.foto_comprovante).length
    // Pneus não cadastrados
    alertas += state.movimentacoesPneu.filter((m) => !m.pneu_cadastrado).length
    // Checklists com divergência
    alertas += state.checklists.filter(
      (c) => c.divergencias_detectadas && c.divergencias_detectadas.length > 0,
    ).length
    return alertas
  }, [state.diesel, state.despesas, state.movimentacoesPneu, state.checklists])

  const contextValue = useMemo<AppContextType>(
    () => ({
      ...state,
      setUsuarioAtual,
      trocarPerfil,
      resetarParaDemo,
      atualizarEmpresa,
      adicionarMotorista,
      atualizarMotorista,
      adicionarVeiculo,
      atualizarVeiculo,
      adicionarDiariaTabela,
      atualizarDiariaTabela,
      adicionarCategoriaDespesa,
      adicionarPneu,
      atualizarPneu,
      adicionarItemChecklistConfig,
      atualizarItemChecklistConfig,
      abrirPeriodo,
      fecharPeriodo,
      reabrirPeriodo,
      confirmarLancamento,
      corrigirEConfirmarLancamento,
      adicionarDiesel,
      adicionarArla,
      adicionarDespesa,
      adicionarAdiantamento,
      adicionarViagem,
      atualizarHorarioViagem,
      atualizarDiariasPeriodo,
      salvarChecklist,
      adicionarMensagemWhatsApp,
      adicionarMovimentacaoPneu,
      totalAConferir,
      totalAlertas,
    }),
    [
      state,
      setUsuarioAtual,
      trocarPerfil,
      resetarParaDemo,
      atualizarEmpresa,
      adicionarMotorista,
      atualizarMotorista,
      adicionarVeiculo,
      atualizarVeiculo,
      adicionarDiariaTabela,
      atualizarDiariaTabela,
      adicionarCategoriaDespesa,
      adicionarPneu,
      atualizarPneu,
      adicionarItemChecklistConfig,
      atualizarItemChecklistConfig,
      abrirPeriodo,
      fecharPeriodo,
      reabrirPeriodo,
      confirmarLancamento,
      corrigirEConfirmarLancamento,
      adicionarDiesel,
      adicionarArla,
      adicionarDespesa,
      adicionarAdiantamento,
      adicionarViagem,
      atualizarHorarioViagem,
      atualizarDiariasPeriodo,
      salvarChecklist,
      adicionarMensagemWhatsApp,
      adicionarMovimentacaoPneu,
      totalAConferir,
      totalAlertas,
    ],
  )

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
}

export function useApp(): AppContextType {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp deve ser usado dentro de um AppProvider')
  }
  return context
}
