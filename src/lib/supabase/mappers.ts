// Conversão entre as tabelas do Supabase e os tipos do app (src/types/index.ts).
// Cada grupo tem "paraRow" (app → banco) e "paraApp" (banco → app).
//
// Regra do produto: o motorista aparece por CÓDIGO (M01, M02...) nas telas —
// nome completo/CPF/telefone ficam só na tabela restrita motorista_contato.

import type { Tables, TablesInsert, Database } from './types'
import type {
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
  OrigemDado,
} from '@/types'

type CaminhaoRow = Tables<'caminhao'>
type MotoristaRow = Tables<'motorista'>
type MotoristaContatoRow = Tables<'motorista_contato'>

function num(v: unknown): number | undefined {
  if (v === null || v === undefined) return undefined
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n : undefined
}

// ---------------- Caminhão ----------------
export function caminhaoParaRow(app: Veiculo, empresaId: string): TablesInsert<'caminhao'> {
  return {
    id: app.id,
    empresa_id: empresaId,
    placa: app.placa.toUpperCase(),
    apelido: app.identificacao,
    tipo: app.tipo,
    // montadora/modelo/ano são NOT NULL no banco; o cadastro do app não os pede.
    montadora: 'Não informado',
    modelo: 'Não informado',
    ano: 1970,
    identificacao: app.identificacao,
    media_referencia_kml: app.media_referencia_kml ?? null,
    tolerancia_percentual: app.tolerancia_percentual ?? null,
    limite_tempo_carga_horas: app.limite_tempo_carga_horas ?? null,
    limite_tempo_descarga_horas: app.limite_tempo_descarga_horas ?? null,
    motorista_principal_id: null,
    status: 'ativo',
    ativo: app.ativo,
  }
}

export function caminhaoParaApp(r: CaminhaoRow): Veiculo {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    tipo: r.tipo,
    placa: r.placa,
    identificacao: r.identificacao ?? r.apelido ?? r.placa,
    media_referencia_kml: num(r.media_referencia_kml),
    tolerancia_percentual: num(r.tolerancia_percentual),
    limite_tempo_carga_horas: num(r.limite_tempo_carga_horas),
    limite_tempo_descarga_horas: num(r.limite_tempo_descarga_horas),
    ativo: r.ativo,
  }
}

// ---------------- Motorista (código; nome fica na tabela restrita) ----------------
export function motoristaParaApp(r: MotoristaRow, contato?: MotoristaContatoRow): Motorista {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    // Nome CURTO (primeiro + segundo) no cadastro visível; completo só no contato.
    nome: r.apelido ?? contato?.nome ?? r.codigo,
    telefone: contato?.telefone ?? '',
    ativo: r.ativo,
    apelido: r.apelido ?? undefined,
  }
}

// ---------------- Cadastros simples ----------------
export function diariaParaApp(r: any): DiariaTabela {
  return { id: r.id, empresa_id: r.empresa_id, nome: r.nome, valor: Number(r.valor) }
}

export function categoriaParaApp(r: any): CategoriaDespesa {
  return { id: r.id, empresa_id: r.empresa_id, nome: r.nome }
}

export function tipoAdiantamentoParaApp(r: any): TipoAdiantamento {
  return { id: r.id, empresa_id: r.empresa_id, nome: r.nome }
}

export function motivoPneuParaApp(r: any): MotivoMovimentacaoPneu {
  return { id: r.id, empresa_id: r.empresa_id, nome: r.nome }
}

export function postoParaApp(r: any): PostoCombustivel {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    nome: r.nome,
    cidade_uf: r.cidade_uf ?? undefined,
    conveniado: r.conveniado,
  }
}

export function pneuParaApp(r: any): Pneu {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    numero_fogo: r.numero_fogo,
    veiculo_id: r.veiculo_id ?? undefined,
    veiculo_placa: r.veiculo_placa ?? undefined,
    posicao_atual: r.posicao_atual ?? undefined,
    data_ultima_movimentacao: r.data_ultima_movimentacao ?? '',
    status: r.status as Pneu['status'],
  }
}

export function itemChecklistParaApp(r: any): ItemChecklistConfig {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    tipo_veiculo: r.tipo_veiculo,
    nome: r.nome,
    foto_obrigatoria: r.foto_obrigatoria,
  }
}

// ---------------- Períodos de viagens (Fase A: ligação ao banco) ----------------
// O banco usa o enum fonte_custo (lido_de_foto_pela_ia / digitado_pelo_motorista /
// lancado_pelo_gestor / nota_fiscal_importada / importacao_de_planilha); o app usa
// o tipo OrigemDado (lido_ia_foto / digitado_motorista / lancado_gestor). Convertemos
// na borda para que calculos.ts e o PDF continuem exatamente como estão.
type FonteCusto = Database['public']['Enums']['fonte_custo']

export function fonteParaOrigemApp(f: FonteCusto | null | undefined): OrigemDado {
  switch (f) {
    case 'lido_de_foto_pela_ia':
      return 'lido_ia_foto'
    case 'lancado_pelo_gestor':
    case 'importacao_de_planilha':
      return 'lancado_gestor'
    case 'digitado_pelo_motorista':
    case 'nota_fiscal_importada':
    default:
      return 'digitado_motorista'
  }
}

export function origemAppParaFonte(o: OrigemDado): FonteCusto {
  switch (o) {
    case 'lido_ia_foto':
      return 'lido_de_foto_pela_ia'
    case 'lancado_gestor':
      return 'lancado_pelo_gestor'
    case 'digitado_motorista':
    default:
      return 'digitado_pelo_motorista'
  }
}

function numOrZero(v: unknown): number {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '0'))
  return Number.isFinite(n) ? n : 0
}

type PeriodoRow = Tables<'periodo_viagens'>
type ViagemRow = Tables<'viagem_carga'>
type DieselRow = Tables<'abastecimento_diesel'>
type ArlaRow = Tables<'abastecimento_arla'>
type DespesaRow = Tables<'despesa_viagem'>
type AdiantamentoRow = Tables<'adiantamento'>
type DiariaDiaRow = Tables<'diaria_dia'>
type ChecklistRow = Tables<'checklist_registro'>
type MovimentacaoPneuRow = Tables<'movimentacao_pneu'>

export function periodoParaApp(r: PeriodoRow): PeriodoViagens {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    prestacao_numero: r.prestacao_numero ?? 0,
    motorista_id: r.motorista_id ?? '',
    motorista_nome: r.motorista_nome ?? '—',
    cavalo_placa: r.cavalo_placa,
    reboque01_placa: r.reboque01_placa ?? undefined,
    reboque02_placa: r.reboque02_placa ?? undefined,
    data_hora_inicial: r.data_hora_inicial,
    data_hora_final: r.data_hora_final ?? undefined,
    km_saida: numOrZero(r.km_saida),
    km_chegada: r.km_chegada != null ? numOrZero(r.km_chegada) : undefined,
    tanque_cheio_saida: r.tanque_cheio_saida,
    tanque_cheio_chegada: r.tanque_cheio_chegada ?? undefined,
    observacoes_cavalo: r.observacoes_cavalo ?? undefined,
    observacoes_reboque01: r.observacoes_reboque01 ?? undefined,
    observacoes_reboque02: r.observacoes_reboque02 ?? undefined,
    saldo_anterior: numOrZero(r.saldo_anterior),
    status: r.status,
    checklist_saida_id: r.checklist_saida_id ?? undefined,
    checklist_entrada_id: r.checklist_entrada_id ?? undefined,
    criado_em: r.criado_em,
    atualizado_em: r.atualizado_em,
  }
}

export function viagemParaApp(r: ViagemRow): ViagemCarga {
  return {
    id: r.id,
    periodo_id: r.periodo_id,
    data: r.data,
    numero_nf: r.numero_nf ?? '',
    empresa_remetente: r.empresa_remetente ?? '',
    empresa_destinataria: r.empresa_destinataria ?? '',
    produto: r.produto ?? '',
    quantidade: numOrZero(r.quantidade),
    unidade: r.unidade ?? 'L',
    valor_unitario: numOrZero(r.valor_unitario),
    valor_total_produto: numOrZero(r.valor_total_produto),
    chegada_base_carregar: r.chegada_base_carregar ?? undefined,
    saida_base_carregado: r.saida_base_carregado ?? undefined,
    chegada_destino_descarregar: r.chegada_destino_descarregar ?? undefined,
    termino_descarregamento: r.termino_descarregamento ?? undefined,
    chave_acesso_nfe: r.chave_acesso_nfe ?? undefined,
    foto_comprovante: r.foto_comprovante ?? undefined,
    situacao: r.situacao,
    origem: fonteParaOrigemApp(r.origem),
    criado_por: r.criado_por ?? '',
    criado_em: r.criado_em,
    conferido_por: r.conferido_por ?? undefined,
    conferido_em: r.conferido_em ?? undefined,
  }
}

export function dieselParaApp(r: DieselRow): AbastecimentoDiesel {
  return {
    id: r.id,
    periodo_id: r.periodo_id ?? '',
    data: r.data,
    posto_nome: r.posto_nome ?? '',
    km: numOrZero(r.km),
    litros: numOrZero(r.litros),
    valor_total: numOrZero(r.valor_total),
    preco_litro: numOrZero(r.preco_litro),
    tanque_cheio: r.tanque_cheio,
    pago_por: (r.pago_por as 'empresa' | 'motorista') ?? 'empresa',
    cnpj_emitente: r.cnpj_emitente ?? undefined,
    chave_acesso_nfe: r.chave_acesso_nfe ?? undefined,
    data_emissao: r.data_emissao ?? undefined,
    foto_comprovante: r.foto_comprovante ?? undefined,
    situacao: r.situacao,
    origem: fonteParaOrigemApp(r.origem),
    criado_por: r.criado_por ?? '',
    criado_em: r.criado_em,
    conferido_por: r.conferido_por ?? undefined,
    conferido_em: r.conferido_em ?? undefined,
  }
}

export function arlaParaApp(r: ArlaRow): AbastecimentoArla {
  return {
    id: r.id,
    periodo_id: r.periodo_id ?? '',
    data: r.data,
    posto_nome: r.posto_nome ?? '',
    km: numOrZero(r.km),
    litros: numOrZero(r.litros),
    valor_total: numOrZero(r.valor_total),
    preco_litro: numOrZero(r.preco_litro),
    pago_por: (r.pago_por as 'empresa' | 'motorista') ?? 'empresa',
    cnpj_emitente: r.cnpj_emitente ?? undefined,
    chave_acesso_nfe: r.chave_acesso_nfe ?? undefined,
    data_emissao: r.data_emissao ?? undefined,
    foto_comprovante: r.foto_comprovante ?? undefined,
    situacao: r.situacao,
    origem: fonteParaOrigemApp(r.origem),
    criado_por: r.criado_por ?? '',
    criado_em: r.criado_em,
    conferido_por: r.conferido_por ?? undefined,
    conferido_em: r.conferido_em ?? undefined,
  }
}

export function despesaParaApp(r: DespesaRow): DespesaManutencao {
  return {
    id: r.id,
    periodo_id: r.periodo_id ?? '',
    data: r.data,
    categoria: r.categoria ?? '',
    descricao: r.descricao ?? '',
    valor: numOrZero(r.valor),
    cnpj_emitente: r.cnpj_emitente ?? undefined,
    chave_acesso_nfe: r.chave_acesso_nfe ?? undefined,
    data_emissao: r.data_emissao ?? undefined,
    foto_comprovante: r.foto_comprovante ?? undefined,
    situacao: r.situacao,
    origem: fonteParaOrigemApp(r.origem),
    criado_por: r.criado_por ?? '',
    criado_em: r.criado_em,
    conferido_por: r.conferido_por ?? undefined,
    conferido_em: r.conferido_em ?? undefined,
  }
}

export function adiantamentoParaApp(r: AdiantamentoRow): Adiantamento {
  return {
    id: r.id,
    periodo_id: r.periodo_id ?? '',
    data: r.data,
    tipo: r.tipo ?? '',
    valor: numOrZero(r.valor),
    comprovante_url: r.foto_comprovante ?? undefined,
    situacao: r.situacao,
    origem: fonteParaOrigemApp(r.origem),
    criado_por: r.criado_por ?? '',
    criado_em: r.criado_em,
    conferido_por: r.conferido_por ?? undefined,
    conferido_em: r.conferido_em ?? undefined,
  }
}

export function diariaDiaParaApp(r: DiariaDiaRow): DiariaDia {
  return {
    data: r.data,
    tipo: (r.tipo as DiariaDia['tipo']) ?? 'diaria',
    tabela_diaria_nome: r.tabela_diaria_nome ?? undefined,
    valor: numOrZero(r.valor),
    observacao: r.observacao ?? undefined,
  }
}

export function checklistParaApp(r: ChecklistRow): ChecklistRegistro {
  return {
    id: r.id,
    empresa_id: r.empresa_id,
    periodo_id: r.periodo_id ?? '',
    tipo: r.tipo,
    veiculo_placa: r.veiculo_placa,
    data_hora: r.data_hora,
    motorista_id: r.motorista_id ?? '',
    motorista_nome: r.motorista_nome ?? '—',
    itens: (r.itens as unknown as ChecklistRegistro['itens']) ?? [],
    divergencias_detectadas:
      (r.divergencias_detectadas as unknown as ChecklistRegistro['divergencias_detectadas']) ??
      undefined,
  }
}

export function movimentacaoPneuParaApp(r: MovimentacaoPneuRow): MovimentacaoPneuLancamento {
  return {
    id: r.id,
    periodo_id: r.periodo_id ?? '',
    data: r.data,
    numero_fogo: r.numero_fogo,
    pneu_cadastrado: r.pneu_cadastrado,
    motivo: r.motivo ?? '',
    posicao_anterior: r.posicao_anterior ?? '',
    placa_anterior: r.placa_anterior ?? '',
    posicao_atual: r.posicao_atual ?? '',
    placa_atual: r.placa_atual ?? '',
    foto_pneu_sai: r.foto_pneu_sai ?? undefined,
    foto_pneu_entra: r.foto_pneu_entra ?? undefined,
    situacao: r.situacao,
    origem: fonteParaOrigemApp(r.origem),
    criado_por: r.criado_por ?? '',
    criado_em: r.criado_em,
    conferido_por: r.conferido_por ?? undefined,
    conferido_em: r.conferido_em ?? undefined,
  }
}
