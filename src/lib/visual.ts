// Identidade visual VetorFrota (seção 9) — tokens compartilhados pelas telas do cliente.
// Grafite #2B2E33, oliva #5B6B3A (ação/ativo), fundo #F4F4F1, cartão branco borda #E6E6E1,
// texto #111111, secundário #5E6166, âmbar #E0A526 SÓ para alerta. Fonte Inter (index.html).

export const CORES = {
  grafite: '#2B2E33',
  grafiteAtivo: '#6B7D45',
  oliva: '#5B6B3A',
  fundo: '#F4F4F1',
  borda: '#E6E6E1',
  texto: '#111111',
  textoSecundario: '#5E6166',
  alerta: '#E0A526',
  alertaFundo: '#FFF6E0',
  branco: '#FFFFFF',
}

// Rótulos em português simples — sem sigla técnica para o cliente.
export const ROTULO_CATEGORIA: Record<string, string> = {
  diesel: 'Diesel',
  arla: 'ARLA',
  manutencao: 'Manutenção',
  pneus: 'Pneus',
  despesa_de_viagem: 'Despesas da viagem',
  diaria: 'Diárias',
  documentos_e_taxas: 'Documentos e taxas',
  seguro: 'Seguro',
  multa: 'Multas',
  outros: 'Outros',
}

export const ROTULO_ORIGEM: Record<string, string> = {
  viagem: 'Viagem',
  patio: 'Pátio',
  administrativo: 'Administrativo',
}

export const ROTULO_FONTE: Record<string, string> = {
  lido_de_foto_pela_ia: 'Foto lida pelo sistema',
  digitado_pelo_motorista: 'Digitado pelo motorista',
  lancado_pelo_gestor: 'Lançado pelo gestor',
  nota_fiscal_importada: 'Nota fiscal importada',
  importacao_de_planilha: 'Importado de planilha',
}

export const ROTULO_SITUACAO: Record<string, string> = {
  a_conferir: 'A conferir',
  conferido: 'Conferido',
  cancelado: 'Cancelado',
}

// Ordem fixa das categorias nas barras do "de onde vem o custo por km".
export const ORDEM_CATEGORIAS = [
  'diesel',
  'manutencao',
  'pneus',
  'despesa_de_viagem',
  'diaria',
  'arla',
  'documentos_e_taxas',
  'seguro',
  'multa',
  'outros',
] as const
