// Conversão entre as tabelas do Supabase e os tipos do app (src/types/index.ts).
// Cada grupo tem "paraRow" (app → banco) e "paraApp" (banco → app).
//
// Regra do produto: o motorista aparece por CÓDIGO (M01, M02...) nas telas —
// nome completo/CPF/telefone ficam só na tabela restrita motorista_contato.

import type { Tables, TablesInsert } from './types'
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
