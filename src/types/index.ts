// Tipos do sistema "Agente de Relatórios de Viagens"
// Desenvolvido para transportadoras de carga rodoviária sem telemetria (Piloto: Transalcool - Olinda/PE)

export type PerfilUsuario = 'gestor' | 'conferente' | 'motorista'

export interface Usuario {
  id: string
  empresa_id: string
  nome: string
  email: string
  perfil: PerfilUsuario
  telefone?: string
  motorista_id?: string
}

export interface Empresa {
  id: string
  nome: string
  cidade_uf: string
  logotipo_url?: string
  dias_sem_lancamento_alerta: number
  ativo: boolean
}

export interface Motorista {
  id: string
  empresa_id: string
  nome: string
  telefone: string
  ativo: boolean
  apelido?: string
}

export interface Veiculo {
  id: string
  empresa_id: string
  tipo: 'cavalo' | 'reboque'
  placa: string
  identificacao: string // ex: "Frota 120 - Volvo FH 540"
  media_referencia_kml?: number // cavalo
  tolerancia_percentual?: number // cavalo ex: 5%
  limite_tempo_carga_horas?: number // cavalo ex: 4 horas
  limite_tempo_descarga_horas?: number // cavalo ex: 4 horas
  sem_telemetria?: boolean // marcado = não dispara o alerta "sem dados" do motor de exceções
  ativo: boolean
}

export interface DiariaTabela {
  id: string
  empresa_id: string
  nome: string
  valor: number
}

export interface CategoriaDespesa {
  id: string
  empresa_id: string
  nome: string
}

export interface TipoAdiantamento {
  id: string
  empresa_id: string
  nome: string
}

export interface MotivoMovimentacaoPneu {
  id: string
  empresa_id: string
  nome: string
}

export interface PostoCombustivel {
  id: string
  empresa_id: string
  nome: string
  cidade_uf?: string
  conveniado: boolean
}

export type StatusPneu = 'em_uso' | 'recapagem' | 'sucata' | 'estoque'

export interface Pneu {
  id: string
  empresa_id: string
  numero_fogo: string
  veiculo_id?: string
  veiculo_placa?: string
  posicao_atual?: string // ex: "Dianteiro Esquerdo", "Tração 1D Interno"
  data_ultima_movimentacao: string
  status: StatusPneu
  observacoes?: string
}

export interface MovimentacaoPneuHistorico {
  id: string
  pneu_id: string
  numero_fogo: string
  data: string
  motivo: string
  placa_anterior?: string
  posicao_anterior?: string
  placa_atual?: string
  posicao_atual?: string
  foto_pneu_sai?: string
  foto_pneu_entra?: string
  audio_url?: string
  periodo_id?: string
  criado_por: string
}

export interface ItemChecklistConfig {
  id: string
  empresa_id: string
  tipo_veiculo: 'cavalo' | 'reboque'
  nome: string
  foto_obrigatoria: boolean
}

export type StatusItemChecklist = 'conforme' | 'ausente' | 'desconforme'

export interface ItemChecklistPreenchido {
  item_config_id: string
  nome: string
  status: StatusItemChecklist
  observacao?: string
  foto_url?: string
  tipo_veiculo: 'cavalo' | 'reboque'
}

export interface ChecklistRegistro {
  id: string
  empresa_id: string
  periodo_id: string
  tipo: 'saida' | 'entrada'
  veiculo_placa: string
  data_hora: string
  motorista_id: string
  motorista_nome: string
  itens: ItemChecklistPreenchido[]
  divergencias_detectadas?: {
    item_nome: string
    status_saida: StatusItemChecklist
    status_entrada: StatusItemChecklist
    observacao_saida?: string
    observacao_entrada?: string
    motorista_saida: string
    motorista_entrada: string
  }[]
}

export type StatusPeriodo = 'aberto' | 'em_conferencia' | 'fechado'
export type SituacaoLancamento = 'a_conferir' | 'conferido' | 'cancelado'
export type OrigemDado = 'lido_ia_foto' | 'digitado_motorista' | 'lancado_gestor'

export interface ViagemCarga {
  id: string
  periodo_id: string
  data: string
  numero_nf: string
  chave_acesso_nfe?: string
  empresa_remetente: string
  empresa_destinataria: string
  produto: string
  quantidade: number
  unidade: string // ex: "L", "KG", "TON"
  valor_unitario: number
  valor_total_produto: number // ATENÇÃO: NUNCA entra no acerto do motorista
  // Horários de carga e descarga
  chegada_base_carregar?: string // ISO data/hora
  saida_base_carregado?: string
  chegada_destino_descarregar?: string
  termino_descarregamento?: string
  situacao: SituacaoLancamento
  origem: OrigemDado
  criado_por: string
  criado_em: string
  conferido_por?: string
  conferido_em?: string
  editado_na_conferencia?: boolean
  diff_conferencia?: string
  foto_comprovante?: string
}

export interface AbastecimentoDiesel {
  id: string
  periodo_id: string
  data: string
  posto_nome: string
  km: number
  litros: number
  valor_total: number
  preco_litro: number
  tanque_cheio: boolean
  pago_por: 'empresa' | 'motorista' // 'motorista' entra no acerto como despesa
  // Campos estruturados da nota fiscal (CBS / impostos futuros)
  cnpj_emitente?: string
  chave_acesso_nfe?: string
  data_emissao?: string
  foto_comprovante?: string
  situacao: SituacaoLancamento
  origem: OrigemDado
  criado_por: string
  criado_em: string
  conferido_por?: string
  conferido_em?: string
  editado_na_conferencia?: boolean
  diff_conferencia?: string
}

export interface AbastecimentoArla {
  id: string
  periodo_id: string
  data: string
  posto_nome: string
  km: number
  litros: number // NUNCA soma no diesel
  valor_total: number
  preco_litro: number
  pago_por: 'empresa' | 'motorista' // 'motorista' entra no acerto como despesa
  cnpj_emitente?: string
  chave_acesso_nfe?: string
  data_emissao?: string
  foto_comprovante?: string
  situacao: SituacaoLancamento
  origem: OrigemDado
  criado_por: string
  criado_em: string
  conferido_por?: string
  conferido_em?: string
  editado_na_conferencia?: boolean
  diff_conferencia?: string
}

export interface DespesaManutencao {
  id: string
  periodo_id: string
  data: string
  categoria: string
  descricao: string
  valor: number
  cnpj_emitente?: string
  chave_acesso_nfe?: string
  data_emissao?: string
  foto_comprovante?: string
  situacao: SituacaoLancamento
  origem: OrigemDado
  criado_por: string
  criado_em: string
  conferido_por?: string
  conferido_em?: string
  editado_na_conferencia?: boolean
  diff_conferencia?: string
}

export interface Adiantamento {
  id: string
  periodo_id: string
  data: string
  tipo: string // Dinheiro, PIX, Saldo Anterior
  valor: number
  comprovante_url?: string
  situacao: SituacaoLancamento
  origem: OrigemDado
  criado_por: string // Apenas gestor
  criado_em: string
  conferido_por?: string
  conferido_em?: string
}

export type TipoDiariaDia = 'diaria' | 'folga' | 'aguardando'

export interface DiariaDia {
  data: string // YYYY-MM-DD
  tipo: TipoDiariaDia
  tabela_diaria_nome?: string
  valor: number // gravado no dia, não muda se tabela mudar
  observacao?: string
}

export interface MovimentacaoPneuLancamento {
  id: string
  periodo_id: string
  data: string
  numero_fogo: string
  pneu_cadastrado: boolean
  motivo: string
  posicao_anterior: string
  placa_anterior: string
  posicao_atual: string
  placa_atual: string
  foto_pneu_sai?: string
  foto_pneu_entra?: string
  audio_posicao_url?: string
  situacao: SituacaoLancamento
  origem: OrigemDado
  criado_por: string
  criado_em: string
  conferido_por?: string
  conferido_em?: string
}

export interface PeriodoViagens {
  id: string
  empresa_id: string
  prestacao_numero: number // Sequencial automático
  motorista_id: string
  motorista_nome: string
  cavalo_placa: string
  reboque01_placa?: string
  reboque02_placa?: string
  data_hora_inicial: string // ISO
  data_hora_final?: string // ISO
  km_saida: number
  km_chegada?: number
  tanque_cheio_saida: boolean
  tanque_cheio_chegada?: boolean
  observacoes_cavalo?: string
  observacoes_reboque01?: string
  observacoes_reboque02?: string
  saldo_anterior: number
  status: StatusPeriodo
  fechado_com_ressalvas?: boolean
  ressalva_fechamento?: string
  reaberto_por?: string
  reaberto_motivo?: string
  reaberto_em?: string
  checklist_saida_id?: string
  checklist_entrada_id?: string
  criado_em: string
  atualizado_em: string
}

export interface MensagemWhatsApp {
  id: string
  periodo_id?: string
  de: 'motorista' | 'agente'
  tipo: 'texto' | 'audio' | 'foto' | 'botoes'
  conteudo: string
  audio_url?: string
  foto_url?: string
  opcoes_botoes?: string[]
  data_hora: string
  lido?: boolean
}

export interface AuditoriaRegistro {
  id: string
  empresa_id: string
  tabela: string
  registro_id: string
  campo: string
  valor_anterior: string
  valor_novo: string
  alterado_por: string
  alterado_em: string
}

export interface CalculoAcertoResultado {
  saldo_anterior: number
  soma_adiantamentos: number
  credito_viagem: number
  total_diarias: number
  total_despesas: number
  combustivel_motorista: number
  arla_motorista: number
  total_a_abater: number
  resultado: number
  tipo_resultado: 'sobra_motorista' | 'empresa_paga' | 'zerado'
  resultado_texto: string
}

export type TipoPendenciaCadastro = 'pneu_nao_cadastrado' | 'checklist_saida_ausente'

export interface PendenciaCadastro {
  id: string
  empresa_id: string
  tipo: TipoPendenciaCadastro
  descricao: string
  periodo_id?: string
  contexto?: string
  resolvida: boolean
  criada_em: string
  resolvida_em?: string
  resolvida_por?: string
}

export interface CalculoAnaliticoResultado {
  distancia_percorrida: number
  total_diesel_litros: number
  media_kml: number
  rotulo_media: 'Média geral' | 'Média geral aproximada'
  dentro_da_referencia?: boolean
  variacao_referencia_percentual?: number
}
