// Tipos utilitários do banco VetorFrota (escritos à mão, não gerados).
// Mantidos simples de propósito: as tabelas do Agente do Motorista continuam
// sendo tipadas por src/types/index.ts; aqui ficam as novas da Fase A.

export type Acesso = 'cliente' | 'equipe'

export interface UsuarioApp {
  id: string
  email: string
  nome: string
  acesso: Acesso
  perfil: 'gestor' | 'conferente' | 'motorista' | 'equipe_vetorfrota'
  empresa_id: string | null
  ativo: boolean
}

export interface EmpresaRow {
  id: string
  nome: string
  cnpj: string | null
  cidade_uf: string | null
  modo: 'com_telemetria' | 'sem_telemetria'
  preco_diesel_referencia: number
  fator_co2_kg_por_litro: number
  limite_consumo_percentual: number
  limite_abastecimento_percentual: number
  limite_marcha_lenta_min_dia: number
  limite_dias_sem_telemetria: number
  limite_dias_sem_lancamento: number
  peso_consumo: number
  peso_marcha_lenta: number
  peso_rpm: number
  peso_velocidade: number
  peso_frenagens: number
  peso_aceleracoes: number
  peso_banguela: number
}

export interface CaminhaoRow {
  id: string
  empresa_id: string
  placa: string
  apelido: string
  tipo: 'cavalo' | 'reboque'
  montadora: string
  modelo: string
  ano: number
  motor: string | null
  capacidade_tanques_litros: number | null
  linha_base_carregado_kml: number | null
  linha_base_vazio_kml: number | null
  motorista_principal_id: string | null
  status: 'ativo' | 'parado' | 'vendido'
}

export interface MotoristaRow {
  id: string
  empresa_id: string
  codigo: string
  apelido: string | null
  ativo: boolean
}

export interface MotoristaContatoRow {
  motorista_id: string
  empresa_id: string
  nome: string
  cpf: string | null
  telefone: string | null
}

export interface LivroCustoRow {
  id: string
  empresa_id: string
  data: string
  caminhao_id: string | null
  motorista_id: string | null
  categoria:
    | 'diesel'
    | 'arla'
    | 'manutencao'
    | 'pneus'
    | 'despesa_de_viagem'
    | 'diaria'
    | 'documentos_e_taxas'
    | 'seguro'
    | 'multa'
    | 'outros'
  descricao: string | null
  valor: number
  litros: number | null
  km: number | null
  origem: 'viagem' | 'patio' | 'administrativo'
  fonte:
    | 'lido_de_foto_pela_ia'
    | 'digitado_pelo_motorista'
    | 'lancado_pelo_gestor'
    | 'nota_fiscal_importada'
    | 'importacao_de_planilha'
  situacao: 'a_conferir' | 'conferido' | 'cancelado'
  cnpj_emitente: string | null
  chave_nota: string | null
  link_comprovante: string | null
  lancamento_origem_tipo: string | null
  lancamento_origem_id: string | null
  cancelado_motivo: string | null
}

export interface TelemetriaImportacaoRow {
  id: string
  empresa_id: string
  nome_arquivo: string
  data_referencia: string | null
  importado_por: string | null
  linhas_lidas: number
  linhas_erro: number
  mapeamento: Record<string, string> | null
  erros: { linha: number; motivo: string }[] | null
  criado_em: string
}

export interface TelemetriaDiariaRow {
  id: string
  empresa_id: string
  caminhao_id: string
  data: string
  km: number | null
  litros: number | null
  kml: number | null
  marcha_lenta_min: number | null
  excesso_rpm_min: number | null
  excesso_velocidade_qtd: number | null
  frenagens_bruscas_qtd: number | null
  aceleracoes_bruscas_qtd: number | null
  banguela_qtd: number | null
  tempo_parado_ligado_min: number | null
  motorista_id: string | null
  importacao_id: string | null
}

export interface LinhaBaseRow {
  id: string
  empresa_id: string
  caminhao_id: string
  periodo: string
  kml_carregado: number | null
  kml_vazio: number | null
  custo_km_referencia: number | null
}

export interface ExcecaoRow {
  id: string
  empresa_id: string
  tipo:
    | 'consumo'
    | 'abastecimento'
    | 'marcha_lenta'
    | 'conducao'
    | 'documento'
    | 'multa'
    | 'prestacao_de_contas'
    | 'telemetria_sem_dados'
    | 'manutencao'
    | 'outro'
  caminhao_id: string | null
  motorista_id: string | null
  titulo: string
  descricao: string
  impacto_mensal: number | null
  prazo: string | null
  agente: 'motorista' | 'patio' | 'telemetria' | 'administrativo' | 'fechamento'
  acao_sugerida: string | null
  status: 'aberta' | 'com_a_equipe' | 'aguardando_o_cliente' | 'resolvida' | 'descartada'
  responsavel: string | null
  historico: { quando: string; quem: string; o_que: string }[]
  resolucao: string | null
  criado_em: string
  atualizado_em: string
}

export interface DecisaoClienteRow {
  id: string
  empresa_id: string
  excecao_id: string | null
  titulo: string
  explicacao: string | null
  etiqueta: string | null
  opcoes: string[]
  resposta: string | null
  respondido_em: string | null
}

export interface FechamentoMensalRow {
  id: string
  empresa_id: string
  mes: string
  km_total: number
  custo_total: number
  custo_km_frota: number
  kml_frota: number
  economia_diesel: number
  co2_kg: number
  status: 'rascunho' | 'validado' | 'enviado'
  criado_em: string
}
