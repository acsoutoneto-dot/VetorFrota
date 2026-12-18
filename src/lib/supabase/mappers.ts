// Conversão entre as tabelas do Supabase e os tipos do app (src/types/index.ts).
// Cada grupo tem "paraRow" (app → banco) e "paraApp" (banco → app).

import type { CaminhaoRow, MotoristaRow, MotoristaContatoRow } from './types'
import type {
  Caminhao,
  Motorista,
  DiariaTabela,
  CategoriaDespesa,
  TipoAdiantamento,
  MotivoMovimentacaoPneu,
  PostoCombustivel,
  Pneu,
  ItemChecklistConfig,
} from '@/types'

type Comum = { id: string; empresa_id: string; ativo: boolean }

function num(v: unknown): number | null {
  if (v === null || v === undefined) return null
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n : null
}

// ---------------- Caminhão ----------------
export function caminhaoParaRow(
  app: Caminhao,
  empresaId: string,
): CaminhaoRow & { identificacao?: string } {
  return {
    id: app.id,
    empresa_id: empresaId,
    placa: app.placa.toUpperCase(),
    apelido: app.apelido,
    tipo: app.tipo === 'carreta' ? 'cavalo' : app.tipo,
    montadora: app.montadora,
    modelo: app.modelo,
    ano: app.ano,
    motor: app.motor ?? null,
    capacidade_tanques_litros: app.capacidadeTanquesLitros ?? null,
    linha_base_carregado_kml: app.linhaBaseCarregadoKml ?? null,
    linha_base_vazio_kml: app.linhaBaseVazioKml ?? null,
    motorista_principal_id: app.motoristaPrincipalId ?? null,
    status: app.status,
  }
}

export function caminhaoParaApp(r: any, contatos: MotoristaContatoRow[] = []): Caminhao {
  return {
    id: r.id,
    placa: r.placa,
    apelido: r.apelido,
    tipo: r.tipo,
    montadora: r.montadora,
    modelo: r.modelo,
    ano: Number(r.ano),
    motor: r.motor ?? '',
    capacidadeTanquesLitros: num(r.capacidade_tanques_litros) ?? 0,
    linhaBaseCarregadoKml: num(r.linha_base_carregado_kml) ?? 0,
    linhaBaseVazioKml: num(r.linha_base_vazio_kml) ?? 0,
    motoristaPrincipalId: r.motorista_principal_id ?? '',
    status: r.status,
    identificacao: r.identificacao ?? r.placa,
    mediaReferenciaKml: num(r.media_referencia_kml) ?? undefined,
    toleranciaPercentual: num(r.tolerancia_percentual) ?? undefined,
    limiteTempoCargaHoras: num(r.limite_tempo_carga_horas) ?? undefined,
    limiteTempoDescargaHoras: num(r.limite_tempo_descarga_horas) ?? undefined,
  }
}

// ---------------- Motorista (código; nome fica na tabela restrita) ----------------
export function motoristaParaApp(r: MotoristaRow, contato?: MotoristaContatoRow): Motorista {
  return {
    id: r.id,
    nome: contato?.nome ?? r.apelido ?? r.codigo,
    codigo: r.codigo,
    telefone: contato?.telefone ?? '',
    cnhCategoria: '',
    cnhVencimento: '',
    ativo: r.ativo,
  }
}

// ---------------- Cadastros simples ----------------
export function diariaParaApp(r: any): DiariaTabela {
  return { id: r.id, nome: r.nome, valor: Number(r.valor), ativa: r.ativo }
}

export function categoriaParaApp(r: any): CategoriaDespesa {
  return { id: r.id, nome: r.nome, ativa: r.ativo }
}

export function tipoAdiantamentoParaApp(r: any): TipoAdiantamento {
  return { id: r.id, nome: r.nome, ativa: r.ativo }
}

export function motivoPneuParaApp(r: any): MotivoMovimentacaoPneu {
  return { id: r.id, nome: r.nome, ativa: r.ativo }
}

export function postoParaApp(r: any): PostoCombustivel {
  return {
    id: r.id,
    nome: r.nome,
    cidadeUf: r.cidade_uf ?? '',
    conveniado: r.conveniado,
    ativa: r.ativo,
  }
}

export function pneuParaApp(r: any): Pneu {
  return {
    id: r.id,
    numeroFogo: r.numero_fogo,
    veiculoId: r.veiculo_id ?? '',
    veiculoPlaca: r.veiculo_placa ?? '',
    posicaoAtual: r.posicao_atual ?? '',
    marca: r.marca ?? '',
    modelo: r.modelo ?? '',
    kmAtual: num(r.km_atual) ?? undefined,
    dataUltimaMovimentacao: r.data_ultima_movimentacao ?? '',
    status: r.status,
  }
}

export function itemChecklistParaApp(r: any): ItemChecklistConfig {
  return {
    id: r.id,
    tipoVeiculo: r.tipo_veiculo,
    nome: r.nome,
    fotoObrigatoria: r.foto_obrigatoria,
    ordem: Number(r.ordem),
    ativa: r.ativo,
  }
}

export type { Comum }
