// Dados de demonstração do sistema (empresa fictícia DEMONSTRAÇÃO)
// Todos os dados fictícios são marcados como DEMONSTRAÇÃO
// Inclui dados que provam exatamente os testes 7.1 e 7.2 descritos no briefing

import {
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
  Usuario,
} from '@/types'

// Estado de demonstração: SEMPRE se chama DEMONSTRAÇÃO, nunca usa o nome de
// uma empresa real (Transalcool) — os dados demo não podem se passar pela real.
export const EMPRESA_DEMO: Empresa = {
  id: 'empresa_demo_01',
  nome: 'DEMONSTRAÇÃO',
  cidade_uf: 'Recife/PE',
  dias_sem_lancamento_alerta: 3,
  ativo: true,
}

export const USUARIOS_DEMO: Usuario[] = [
  {
    id: 'user_gestor_01',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Carlos Eduardo (Gestor de Frota)',
    email: 'carlos.gestao@transalcool.com.br',
    perfil: 'gestor',
    telefone: '(81) 98877-6655',
  },
  {
    id: 'user_conf_01',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Mariana Silva (Conferente)',
    email: 'mariana.conferencia@transalcool.com.br',
    perfil: 'conferente',
    telefone: '(81) 97766-5544',
  },
  {
    id: 'user_mot_01',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Severino Ramos (Motorista)',
    email: 'severino.motorista@transalcool.com.br',
    perfil: 'motorista',
    telefone: '(81) 99123-4567',
    motorista_id: 'mot_01',
  },
  {
    id: 'user_mot_02',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'José Valdemir (Motorista)',
    email: 'valdemir.motorista@transalcool.com.br',
    perfil: 'motorista',
    telefone: '(81) 99876-5432',
    motorista_id: 'mot_02',
  },
]

export const MOTORISTAS_DEMO: Motorista[] = [
  {
    id: 'mot_01',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Severino Ramos dos Santos',
    telefone: '(81) 99123-4567',
    ativo: true,
    apelido: 'Biu',
  },
  {
    id: 'mot_02',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'José Valdemir de Lima',
    telefone: '(81) 99876-5432',
    ativo: true,
    apelido: 'Val',
  },
  {
    id: 'mot_03',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Antônio Marcos Ferreira',
    telefone: '(81) 98765-4321',
    ativo: true,
    apelido: 'Tonho',
  },
]

export const VEICULOS_DEMO: Veiculo[] = [
  {
    id: 'veic_01',
    empresa_id: EMPRESA_DEMO.id,
    tipo: 'cavalo',
    placa: 'PEA-7A89',
    identificacao: 'Cavalo Volvo FH 540 6x4 (Frota 101)',
    media_referencia_kml: 2.45,
    tolerancia_percentual: 5.0,
    limite_tempo_carga_horas: 3.5,
    limite_tempo_descarga_horas: 4.0,
    ativo: true,
  },
  {
    id: 'veic_02',
    empresa_id: EMPRESA_DEMO.id,
    tipo: 'cavalo',
    placa: 'KLS-4412',
    identificacao: 'Cavalo Scania R450 6x2 (Frota 102)',
    media_referencia_kml: 2.6,
    tolerancia_percentual: 5.0,
    limite_tempo_carga_horas: 3.0,
    limite_tempo_descarga_horas: 3.5,
    ativo: true,
  },
  {
    id: 'veic_03',
    empresa_id: EMPRESA_DEMO.id,
    tipo: 'reboque',
    placa: 'RTA-1E23',
    identificacao: 'Tanque Inox 35.000L Álcool (Semirreboque 1)',
    ativo: true,
  },
  {
    id: 'veic_04',
    empresa_id: EMPRESA_DEMO.id,
    tipo: 'reboque',
    placa: 'RTB-9H88',
    identificacao: 'Tanque Inox 30.000L Álcool (Semirreboque 2)',
    ativo: true,
  },
]

// Seção 4: Dados iniciais de exemplo para a Transalcool: R$ 70,00, R$ 80,00, R$ 170,00 e R$ 180,00
export const DIARIAS_TABELA_DEMO: DiariaTabela[] = [
  { id: 'diaria_01', empresa_id: EMPRESA_DEMO.id, nome: 'Nordeste Padrão', valor: 70.0 },
  { id: 'diaria_02', empresa_id: EMPRESA_DEMO.id, nome: 'Nordeste Especial', valor: 80.0 },
  { id: 'diaria_03', empresa_id: EMPRESA_DEMO.id, nome: 'Sudeste / Centro-Oeste', valor: 170.0 },
  { id: 'diaria_04', empresa_id: EMPRESA_DEMO.id, nome: 'Sul / Longa Distância', valor: 180.0 },
]

export const CATEGORIAS_DESPESA_DEMO: CategoriaDespesa[] = [
  { id: 'cat_01', empresa_id: EMPRESA_DEMO.id, nome: 'Pedágio' },
  { id: 'cat_02', empresa_id: EMPRESA_DEMO.id, nome: 'Alimentação' },
  { id: 'cat_03', empresa_id: EMPRESA_DEMO.id, nome: 'Borracharia' },
  { id: 'cat_04', empresa_id: EMPRESA_DEMO.id, nome: 'Manutenção' },
  { id: 'cat_05', empresa_id: EMPRESA_DEMO.id, nome: 'Estacionamento' },
  { id: 'cat_06', empresa_id: EMPRESA_DEMO.id, nome: 'Combustível pago pelo motorista' },
  { id: 'cat_07', empresa_id: EMPRESA_DEMO.id, nome: 'Outros' },
]

export const TIPOS_ADIANTAMENTO_DEMO: TipoAdiantamento[] = [
  { id: 't_adiant_01', empresa_id: EMPRESA_DEMO.id, nome: 'Dinheiro' },
  { id: 't_adiant_02', empresa_id: EMPRESA_DEMO.id, nome: 'PIX' },
  { id: 't_adiant_03', empresa_id: EMPRESA_DEMO.id, nome: 'Saldo do período anterior' },
]

export const MOTIVOS_MOV_PNEU_DEMO: MotivoMovimentacaoPneu[] = [
  { id: 'mot_pneu_01', empresa_id: EMPRESA_DEMO.id, nome: 'Furo' },
  { id: 'mot_pneu_02', empresa_id: EMPRESA_DEMO.id, nome: 'Rodízio' },
  { id: 'mot_pneu_03', empresa_id: EMPRESA_DEMO.id, nome: 'Estouro' },
  { id: 'mot_pneu_04', empresa_id: EMPRESA_DEMO.id, nome: 'Desgaste' },
  { id: 'mot_pneu_05', empresa_id: EMPRESA_DEMO.id, nome: 'Outro' },
]

export const POSTOS_DEMO: PostoCombustivel[] = [
  {
    id: 'posto_01',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Posto Cruzeiro da Mata (BR-101 Escada/PE)',
    cidade_uf: 'Escada/PE',
    conveniado: true,
  },
  {
    id: 'posto_02',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Auto Posto Alvorada do Sertão',
    cidade_uf: 'Salgueiro/PE',
    conveniado: true,
  },
  {
    id: 'posto_03',
    empresa_id: EMPRESA_DEMO.id,
    nome: 'Posto Graal Petróleo',
    cidade_uf: 'Vitória da Conquista/BA',
    conveniado: false,
  },
]

export const PNEUS_DEMO: Pneu[] = [
  {
    id: 'pneu_01',
    empresa_id: EMPRESA_DEMO.id,
    numero_fogo: 'FOG-00128',
    veiculo_id: 'veic_01',
    veiculo_placa: 'PEA-7A89',
    posicao_atual: 'Dianteiro Esquerdo (DE)',
    data_ultima_movimentacao: '2025-02-01',
    status: 'em_uso',
  },
  {
    id: 'pneu_02',
    empresa_id: EMPRESA_DEMO.id,
    numero_fogo: 'FOG-00129',
    veiculo_id: 'veic_01',
    veiculo_placa: 'PEA-7A89',
    posicao_atual: 'Dianteiro Direito (DD)',
    data_ultima_movimentacao: '2025-02-01',
    status: 'em_uso',
  },
  {
    id: 'pneu_03',
    empresa_id: EMPRESA_DEMO.id,
    numero_fogo: 'FOG-00344',
    veiculo_id: 'veic_01',
    veiculo_placa: 'PEA-7A89',
    posicao_atual: 'Tração 1E Externo',
    data_ultima_movimentacao: '2025-02-10',
    status: 'em_uso',
  },
  {
    id: 'pneu_04',
    empresa_id: EMPRESA_DEMO.id,
    numero_fogo: 'FOG-00780',
    veiculo_placa: 'ESTOQUE',
    posicao_atual: 'Galpão Olinda',
    data_ultima_movimentacao: '2025-02-15',
    status: 'estoque',
  },
  {
    id: 'pneu_05',
    empresa_id: EMPRESA_DEMO.id,
    numero_fogo: 'FOG-00911',
    veiculo_placa: 'RECAPADORA',
    posicao_atual: 'Recapadora Recife',
    data_ultima_movimentacao: '2025-02-12',
    status: 'recapagem',
  },
]

export const ITENS_CHECKLIST_CONFIG_DEMO: ItemChecklistConfig[] = [
  {
    id: 'chk_cfg_01',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Estepe do Cavalo (pressão e borracha)',
    foto_obrigatoria: true,
  },
  {
    id: 'chk_cfg_02',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Macaco hidráulico e chave de roda',
    foto_obrigatoria: true,
  },
  {
    id: 'chk_cfg_03',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Triângulo de sinalização (2 unidades)',
    foto_obrigatoria: false,
  },
  {
    id: 'chk_cfg_04',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Extintor de incêndio ABC (lacre e carga)',
    foto_obrigatoria: true,
  },
  {
    id: 'chk_cfg_05',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Documentos do veículo (CRLV e ANTT)',
    foto_obrigatoria: false,
  },
  {
    id: 'chk_cfg_06',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Tacógrafo e disco reserva',
    foto_obrigatoria: false,
  },
  {
    id: 'chk_cfg_07',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'cavalo',
    nome: 'Lonas e cordas de amarração',
    foto_obrigatoria: false,
  },
  {
    id: 'chk_cfg_08',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'reboque',
    nome: 'Válvulas de descarga e lacres do tanque',
    foto_obrigatoria: true,
  },
  {
    id: 'chk_cfg_09',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'reboque',
    nome: 'Mangote de descarga de etanol',
    foto_obrigatoria: true,
  },
  {
    id: 'chk_cfg_10',
    empresa_id: EMPRESA_DEMO.id,
    tipo_veiculo: 'reboque',
    nome: 'Aterramento e cabo estático',
    foto_obrigatoria: false,
  },
]

// =========================================================================
// PERÍODO 101: O PERÍODO DE TESTE DAS SEÇÕES 7.1 E 7.2
// Seção 7.1:
// Saldo anterior: R$ 50,00
// Adiantamentos: R$ 600,00 e R$ 400,00 -> Crédito: R$ 1.050,00
// Diárias: 5 dias de R$ 80,00 (R$ 400,00) e 3 dias de R$ 170,00 (R$ 510,00) -> Total diárias R$ 910,00
// Despesas: R$ 150,00
// Total a abater: R$ 1.060,00
// Resultado: -R$ 10,00 -> "Empresa paga ao motorista R$ 10,00"
//
// Seção 7.2:
// KM saída 100.000, KM chegada 104.200 -> Distância 4.200 km
// Diesel: 1.680 L -> Média geral 2,50 km/L (tanque saiu e voltou cheio)
// =========================================================================
export const PERIODO_TESTE_DEMO: PeriodoViagens = {
  id: 'per_101',
  empresa_id: EMPRESA_DEMO.id,
  prestacao_numero: 1042,
  motorista_id: 'mot_01',
  motorista_nome: 'Severino Ramos dos Santos',
  cavalo_placa: 'PEA-7A89',
  reboque01_placa: 'RTA-1E23',
  reboque02_placa: 'RTB-9H88',
  data_hora_inicial: '2025-02-10T07:00:00-03:00',
  data_hora_final: '2025-02-18T18:30:00-03:00',
  km_saida: 100000,
  km_chegada: 104200,
  tanque_cheio_saida: true,
  tanque_cheio_chegada: true,
  observacoes_cavalo: 'Freio motor revisado antes da saída. Tudo ok.',
  observacoes_reboque01: 'Tanque 01 lavado e descontaminado para álcool etílico neutro.',
  observacoes_reboque02: 'Válvula de fundo com lacre Transalcool #4412.',
  saldo_anterior: 50.0,
  status: 'em_conferencia',
  checklist_saida_id: 'chk_sai_ant_101',
  checklist_entrada_id: 'chk_ent_101',
  criado_em: '2025-02-10T07:00:00-03:00',
  atualizado_em: '2025-02-18T18:30:00-03:00',
}

export const ADIANTAMENTOS_TESTE_DEMO: Adiantamento[] = [
  {
    id: 'adt_01',
    periodo_id: 'per_101',
    data: '2025-02-10',
    tipo: 'PIX',
    valor: 600.0,
    situacao: 'conferido',
    origem: 'lancado_gestor',
    criado_por: 'Carlos Eduardo (Gestor)',
    criado_em: '2025-02-10T08:00:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-10T08:15:00-03:00',
  },
  {
    id: 'adt_02',
    periodo_id: 'per_101',
    data: '2025-02-14',
    tipo: 'PIX',
    valor: 400.0,
    situacao: 'conferido',
    origem: 'lancado_gestor',
    criado_por: 'Carlos Eduardo (Gestor)',
    criado_em: '2025-02-14T11:30:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-14T12:00:00-03:00',
  },
]

export const DIARIAS_TESTE_DEMO: DiariaDia[] = [
  // 5 dias de R$ 80,00 (Nordeste Especial)
  {
    data: '2025-02-10',
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Especial',
    valor: 80.0,
    observacao: 'Olinda -> Salgueiro',
  },
  {
    data: '2025-02-11',
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Especial',
    valor: 80.0,
    observacao: 'Salgueiro -> Juazeiro/BA',
  },
  {
    data: '2025-02-12',
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Especial',
    valor: 80.0,
    observacao: 'Juazeiro -> Feira de Santana',
  },
  {
    data: '2025-02-13',
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Especial',
    valor: 80.0,
    observacao: 'Feira de Santana -> Vitória da Conquista',
  },
  {
    data: '2025-02-14',
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Especial',
    valor: 80.0,
    observacao: 'Vitória da Conquista -> Teófilo Otoni',
  },
  // 3 dias de R$ 170,00 (Sudeste / Centro-Oeste)
  {
    data: '2025-02-15',
    tipo: 'diaria',
    tabela_diaria_nome: 'Sudeste / Centro-Oeste',
    valor: 170.0,
    observacao: 'Teófilo Otoni -> Betim/MG',
  },
  {
    data: '2025-02-16',
    tipo: 'diaria',
    tabela_diaria_nome: 'Sudeste / Centro-Oeste',
    valor: 170.0,
    observacao: 'Descarga Betim / Aguardo Usina',
  },
  {
    data: '2025-02-17',
    tipo: 'diaria',
    tabela_diaria_nome: 'Sudeste / Centro-Oeste',
    valor: 170.0,
    observacao: 'Retorno Betim -> Governador Valadares',
  },
]

export const DESPESAS_TESTE_DEMO: DespesaManutencao[] = [
  {
    id: 'desp_01',
    periodo_id: 'per_101',
    data: '2025-02-12',
    categoria: 'Borracharia',
    descricao: 'Conserto de furo pneu tração externa e calibragem',
    valor: 70.0,
    cnpj_emitente: '12.345.678/0001-90',
    chave_acesso_nfe: '29250212345678000190550010000142341998765432',
    data_emissao: '2025-02-12',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=receipt+paper&color=gray',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-12T14:20:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-12T15:00:00-03:00',
  },
  {
    id: 'desp_02',
    periodo_id: 'per_101',
    data: '2025-02-15',
    categoria: 'Estacionamento',
    descricao: 'Pernoite pátio fechado seguro Rodovia Fernão Dias',
    valor: 80.0,
    cnpj_emitente: '98.765.432/0001-10',
    chave_acesso_nfe: '31250298765432000110650020000987121234567890',
    data_emissao: '2025-02-15',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=invoice+ticket&color=blue',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-15T21:10:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-16T08:30:00-03:00',
  },
]

// Diesel de teste da seção 7.2: Total 1.680 L
export const DIESEL_TESTE_DEMO: AbastecimentoDiesel[] = [
  {
    id: 'dsl_01',
    periodo_id: 'per_101',
    data: '2025-02-10',
    posto_nome: 'Posto Cruzeiro da Mata (BR-101 Escada/PE)',
    km: 100450,
    litros: 420.0,
    valor_total: 2478.0,
    preco_litro: 5.9,
    tanque_cheio: true,
    pago_por: 'empresa',
    cnpj_emitente: '04.123.456/0001-88',
    chave_acesso_nfe: '26250204123456000188550010001234561009876543',
    data_emissao: '2025-02-10',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=fuel+station+receipt&color=yellow',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-10T11:40:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-10T14:00:00-03:00',
  },
  {
    id: 'dsl_02',
    periodo_id: 'per_101',
    data: '2025-02-12',
    posto_nome: 'Auto Posto Alvorada do Sertão',
    km: 101700,
    litros: 480.0,
    valor_total: 2832.0,
    preco_litro: 5.9,
    tanque_cheio: true,
    pago_por: 'empresa',
    cnpj_emitente: '07.654.321/0001-22',
    chave_acesso_nfe: '26250207654321000122550010007890121112223334',
    data_emissao: '2025-02-12',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=fuel+pump+reading&color=orange',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-12T16:15:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-12T17:00:00-03:00',
  },
  {
    id: 'dsl_03',
    periodo_id: 'per_101',
    data: '2025-02-14',
    posto_nome: 'Posto Graal Petróleo',
    km: 102950,
    litros: 500.0,
    valor_total: 2990.0,
    preco_litro: 5.98,
    tanque_cheio: true,
    pago_por: 'empresa',
    cnpj_emitente: '11.222.333/0001-44',
    chave_acesso_nfe: '29250211222333000144550010003456781998877665',
    data_emissao: '2025-02-14',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=gas+station+receipt&color=green',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-14T18:00:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-14T19:30:00-03:00',
  },
  {
    id: 'dsl_04',
    periodo_id: 'per_101',
    data: '2025-02-18',
    posto_nome: 'Posto Cruzeiro da Mata (BR-101 Escada/PE)',
    km: 104200,
    litros: 280.0,
    valor_total: 1652.0,
    preco_litro: 5.9,
    tanque_cheio: true, // Completa tanque na chegada
    pago_por: 'empresa',
    cnpj_emitente: '04.123.456/0001-88',
    chave_acesso_nfe: '26250204123456000188550010009988771445566778',
    data_emissao: '2025-02-18',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=cash+register+receipt&color=white',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-18T17:45:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-18T18:15:00-03:00',
  },
]

export const ARLA_TESTE_DEMO: AbastecimentoArla[] = [
  {
    id: 'arla_01',
    periodo_id: 'per_101',
    data: '2025-02-12',
    posto_nome: 'Auto Posto Alvorada do Sertão',
    km: 101700,
    litros: 45.0,
    valor_total: 157.5,
    preco_litro: 3.5,
    pago_por: 'empresa',
    cnpj_emitente: '07.654.321/0001-22',
    chave_acesso_nfe: '26250207654321000122550010007890131112223335',
    data_emissao: '2025-02-12',
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=invoice&color=blue',
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-12T16:20:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-12T17:00:00-03:00',
  },
]

export const VIAGENS_TESTE_DEMO: ViagemCarga[] = [
  {
    id: 'viag_01',
    periodo_id: 'per_101',
    data: '2025-02-10',
    numero_nf: '000.124.890',
    empresa_remetente: 'Destilaria São José S/A (Pombos/PE)',
    empresa_destinataria: 'Distribuidora Shell Brasil (Candeias/BA)',
    chave_acesso_nfe: '29250212345678000190550010000142341998765432',
    produto: 'Álcool Etílico Anidro Combustível (AEAC)',
    quantidade: 45000,
    unidade: 'L',
    valor_unitario: 3.42,
    valor_total_produto: 153900.0, // NUNCA entra no acerto
    chegada_base_carregar: '2025-02-10T08:30:00-03:00',
    saida_base_carregado: '2025-02-10T11:30:00-03:00', // 3h de carga (limite 3.5h - OK)
    chegada_destino_descarregar: '2025-02-12T09:00:00-03:00',
    termino_descarregamento: '2025-02-12T12:30:00-03:00', // 3.5h de descarga (limite 4h - OK)
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-10T08:35:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-10T14:10:00-03:00',
  },
  {
    id: 'viag_02',
    periodo_id: 'per_101',
    data: '2025-02-13',
    numero_nf: '000.088.312',
    empresa_remetente: 'Usina Coruripe Açúcar e Álcool',
    empresa_destinataria: 'Ipiranga Produtos de Petróleo (Betim/MG)',
    chave_acesso_nfe: '31250298765432000110650020000987121234567890',
    produto: 'Álcool Etílico Hidratado Carburante (AEHC)',
    quantidade: 44800,
    unidade: 'L',
    valor_unitario: 2.98,
    valor_total_produto: 133504.0,
    chegada_base_carregar: '2025-02-13T07:15:00-03:00',
    saida_base_carregado: '2025-02-13T10:00:00-03:00', // 2h45min carga
    chegada_destino_descarregar: '2025-02-16T08:00:00-03:00',
    termino_descarregamento: '2025-02-16T11:45:00-03:00', // 3h45min descarga
    situacao: 'conferido',
    origem: 'lido_ia_foto',
    criado_por: 'Severino Ramos',
    criado_em: '2025-02-13T07:20:00-03:00',
    conferido_por: 'Mariana Silva',
    conferido_em: '2025-02-13T11:00:00-03:00',
  },
]

// =========================================================================
// PERÍODO 102: PERÍODO ABERTO ATUAL COM ALERTAS EM TEMPO REAL
// Motorista na estrada, viagem em andamento com tempo de carga ESTOURADO (> 3h)
// Combustível pago pelo motorista a conferir!
// Pneu não cadastrado informado pelo motorista!
// =========================================================================
export const PERIODO_ABERTO_DEMO: PeriodoViagens = {
  id: 'per_102',
  empresa_id: EMPRESA_DEMO.id,
  prestacao_numero: 1043,
  motorista_id: 'mot_02',
  motorista_nome: 'José Valdemir de Lima',
  cavalo_placa: 'KLS-4412',
  reboque01_placa: 'RTA-1E23',
  data_hora_inicial: new Date(Date.now() - 48 * 3600 * 1000).toISOString(), // 2 dias atrás
  km_saida: 245100,
  tanque_cheio_saida: true,
  observacoes_cavalo: 'Troca de óleo realizada recentemente na concessionária.',
  saldo_anterior: 0,
  status: 'aberto',
  checklist_entrada_id: 'chk_ent_102',
  criado_em: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
  atualizado_em: new Date().toISOString(),
}

export const ADIANTAMENTOS_ABERTO_DEMO: Adiantamento[] = [
  {
    id: 'adt_03',
    periodo_id: 'per_102',
    data: new Date(Date.now() - 47 * 3600 * 1000).toISOString().split('T')[0],
    tipo: 'PIX',
    valor: 800.0,
    situacao: 'conferido',
    origem: 'lancado_gestor',
    criado_por: 'Carlos Eduardo (Gestor)',
    criado_em: new Date(Date.now() - 47 * 3600 * 1000).toISOString(),
    conferido_por: 'Mariana Silva',
    conferido_em: new Date(Date.now() - 47 * 3600 * 1000).toISOString(),
  },
]

export const DIARIAS_ABERTO_DEMO: DiariaDia[] = [
  {
    data: new Date(Date.now() - 48 * 3600 * 1000).toISOString().split('T')[0],
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Padrão',
    valor: 70.0,
    observacao: 'Saída Olinda -> Vitória de Santo Antão',
  },
  {
    data: new Date(Date.now() - 24 * 3600 * 1000).toISOString().split('T')[0],
    tipo: 'diaria',
    tabela_diaria_nome: 'Nordeste Padrão',
    valor: 70.0,
    observacao: 'Aguardando liberação de carregamento',
  },
]

export const DIESEL_ABERTO_DEMO: AbastecimentoDiesel[] = [
  {
    id: 'dsl_aberto_01',
    periodo_id: 'per_102',
    data: new Date(Date.now() - 30 * 3600 * 1000).toISOString().split('T')[0],
    posto_nome: 'Posto Cruzeiro da Mata (BR-101 Escada/PE)',
    km: 245380,
    litros: 310.0,
    valor_total: 1844.5,
    preco_litro: 5.95,
    tanque_cheio: false,
    pago_por: 'motorista', // ALERTA: Combustível pago pelo motorista!
    cnpj_emitente: '04.123.456/0001-88',
    chave_acesso_nfe: '26250204123456000188550010005544331998877661',
    data_emissao: new Date(Date.now() - 30 * 3600 * 1000).toISOString().split('T')[0],
    foto_comprovante: 'https://img.usecurling.com/p/800/600?q=receipt+paper&color=yellow',
    situacao: 'a_conferir', // ALERTA: Fila de conferência
    origem: 'lido_ia_foto',
    criado_por: 'José Valdemir',
    criado_em: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
  },
]

export const DESPESAS_ABERTO_DEMO: DespesaManutencao[] = [
  {
    id: 'desp_aberto_01',
    periodo_id: 'per_102',
    data: new Date(Date.now() - 26 * 3600 * 1000).toISOString().split('T')[0],
    categoria: 'Alimentação',
    descricao: 'Almoço e janta no posto fiscal',
    valor: 65.0,
    foto_comprovante: '', // ALERTA: Lançamento sem foto!
    situacao: 'a_conferir',
    origem: 'digitado_motorista',
    criado_por: 'José Valdemir',
    criado_em: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
  },
]

// Viagem com carga demorando mais de 5 horas (limite do veículo é 3.0 horas!) -> ALERTA VERMELHO EM TEMPO REAL
export const VIAGENS_ABERTO_DEMO: ViagemCarga[] = [
  {
    id: 'viag_aberto_01',
    periodo_id: 'per_102',
    data: new Date(Date.now() - 6 * 3600 * 1000).toISOString().split('T')[0],
    numero_nf: '000.198.441',
    empresa_remetente: 'Destilaria JB Açúcar e Álcool (Vitória/PE)',
    empresa_destinataria: 'Terminal Petrobras (Suape/PE)',
    produto: 'Etanol Neutro Farmacêutico',
    quantidade: 42000,
    unidade: 'L',
    valor_unitario: 4.1,
    valor_total_produto: 172200.0,
    chegada_base_carregar: new Date(Date.now() - 5.5 * 3600 * 1000).toISOString(), // Chegou há 5.5 horas!
    // saida_base_carregado: AINDA NÃO SAIU! Limite é 3.0h -> ALERTA VERMELHO!
    situacao: 'a_conferir',
    origem: 'digitado_motorista',
    criado_por: 'José Valdemir',
    criado_em: new Date(Date.now() - 5.4 * 3600 * 1000).toISOString(),
  },
]

// Movimentação de pneu com pneu NÃO CADASTRADO (ALERTA!)
export const MOVIMENTACOES_PNEU_DEMO: MovimentacaoPneuLancamento[] = [
  {
    id: 'mov_pneu_01',
    periodo_id: 'per_102',
    data: new Date(Date.now() - 12 * 3600 * 1000).toISOString().split('T')[0],
    numero_fogo: 'FOG-99999', // Pneu não existe no cadastro!
    pneu_cadastrado: false,
    motivo: 'Furo',
    posicao_anterior: 'Tração 1E Externo',
    placa_anterior: 'KLS-4412',
    posicao_atual: 'Estepe Cavalo',
    placa_atual: 'KLS-4412',
    foto_pneu_sai: 'https://img.usecurling.com/p/800/600?q=truck+tire&color=black',
    foto_pneu_entra: 'https://img.usecurling.com/p/800/600?q=new+truck+tire&color=black',
    situacao: 'a_conferir',
    origem: 'digitado_motorista',
    criado_por: 'José Valdemir',
    criado_em: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  },
]

// Checklist de saída vs checklist de entrada com divergência
export const CHECKLIST_SAIDA_ANTERIOR_DEMO: ChecklistRegistro = {
  id: 'chk_sai_ant_101',
  empresa_id: EMPRESA_DEMO.id,
  periodo_id: 'per_101',
  tipo: 'saida',
  veiculo_placa: 'PEA-7A89',
  data_hora: '2025-02-18T18:00:00-03:00',
  motorista_id: 'mot_01',
  motorista_nome: 'Severino Ramos dos Santos',
  itens: [
    {
      item_config_id: 'chk_cfg_01',
      nome: 'Estepe do Cavalo (pressão e borracha)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
      foto_url: 'https://img.usecurling.com/p/600/400?q=spare+tire',
    },
    {
      item_config_id: 'chk_cfg_02',
      nome: 'Macaco hidráulico e chave de roda',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
      foto_url: 'https://img.usecurling.com/p/600/400?q=car+jack',
    },
    {
      item_config_id: 'chk_cfg_03',
      nome: 'Triângulo de sinalização (2 unidades)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_04',
      nome: 'Extintor de incêndio ABC (lacre e carga)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
      foto_url: 'https://img.usecurling.com/p/600/400?q=fire+extinguisher',
    },
  ],
}

export const CHECKLIST_ENTRADA_TESTE_DEMO: ChecklistRegistro = {
  id: 'chk_ent_101',
  empresa_id: EMPRESA_DEMO.id,
  periodo_id: 'per_101',
  tipo: 'entrada',
  veiculo_placa: 'PEA-7A89',
  data_hora: '2025-02-18T18:20:00-03:00',
  motorista_id: 'mot_01',
  motorista_nome: 'Severino Ramos dos Santos',
  itens: [
    {
      item_config_id: 'chk_cfg_01',
      nome: 'Estepe do Cavalo (pressão e borracha)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_02',
      nome: 'Macaco hidráulico e chave de roda',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_03',
      nome: 'Triângulo de sinalização (2 unidades)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_04',
      nome: 'Extintor de incêndio ABC (lacre e carga)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
  ],
}

export const CHECKLIST_ENTRADA_NOVO_DEMO: ChecklistRegistro = {
  id: 'chk_ent_102',
  empresa_id: EMPRESA_DEMO.id,
  periodo_id: 'per_102',
  tipo: 'entrada',
  veiculo_placa: 'PEA-7A89',
  data_hora: '2025-02-19T07:30:00-03:00',
  motorista_id: 'mot_02',
  motorista_nome: 'José Valdemir de Lima',
  itens: [
    {
      item_config_id: 'chk_cfg_01',
      nome: 'Estepe do Cavalo (pressão e borracha)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_02',
      nome: 'Macaco hidráulico e chave de roda',
      status: 'ausente', // DIVERGÊNCIA DETECTADA! Sumiu o macaco!
      observacao: 'Macaco hidráulico não encontrado na gaveta de ferramentas do cavalo.',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_03',
      nome: 'Triângulo de sinalização (2 unidades)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
    {
      item_config_id: 'chk_cfg_04',
      nome: 'Extintor de incêndio ABC (lacre e carga)',
      status: 'conforme',
      tipo_veiculo: 'cavalo',
    },
  ],
  divergencias_detectadas: [
    {
      item_nome: 'Macaco hidráulico e chave de roda',
      status_saida: 'conforme',
      status_entrada: 'ausente',
      observacao_saida: 'Presente no fechamento do período 1042',
      observacao_entrada: 'Macaco hidráulico não encontrado na gaveta de ferramentas do cavalo.',
      motorista_saida: 'Severino Ramos dos Santos',
      motorista_entrada: 'José Valdemir de Lima',
    },
  ],
}

// Histórico de mensagens do WhatsApp simulado do período 101
export const MENSAGENS_WHATSAPP_DEMO: MensagemWhatsApp[] = [
  {
    id: 'msg_01',
    periodo_id: 'per_101',
    de: 'agente',
    tipo: 'texto',
    conteudo:
      'Olá, Severino! Bem-vindo ao Agente de Prestação de Contas (DEMONSTRAÇÃO). Como posso ajudar hoje?',
    data_hora: '2025-02-10T07:00:00-03:00',
  },
  {
    id: 'msg_02',
    periodo_id: 'per_101',
    de: 'agente',
    tipo: 'botoes',
    conteudo: 'Escolha uma ação para começar seu período:',
    opcoes_botoes: ['Abrir período', 'Checklist', 'Ajuda'],
    data_hora: '2025-02-10T07:00:05-03:00',
  },
  {
    id: 'msg_03',
    periodo_id: 'per_101',
    de: 'motorista',
    tipo: 'texto',
    conteudo: 'Abrir período',
    data_hora: '2025-02-10T07:01:00-03:00',
  },
  {
    id: 'msg_04',
    periodo_id: 'per_101',
    de: 'agente',
    tipo: 'texto',
    conteudo:
      'Perfeito! Cavalo PEA-7A89 identificado. Reboques RTA-1E23 e RTB-9H88 vinculados. KM de saída: 100.000. Tanque cheio? Sim.',
    data_hora: '2025-02-10T07:01:15-03:00',
  },
  {
    id: 'msg_05',
    periodo_id: 'per_101',
    de: 'motorista',
    tipo: 'foto',
    conteudo: 'Foto do cupom fiscal do Posto Cruzeiro da Mata',
    foto_url: 'https://img.usecurling.com/p/800/600?q=fuel+receipt&color=yellow',
    data_hora: '2025-02-10T11:40:00-03:00',
  },
  {
    id: 'msg_06',
    periodo_id: 'per_101',
    de: 'agente',
    tipo: 'audio',
    conteudo:
      'Severino, li seu cupom: Posto Cruzeiro da Mata, 420 litros de Diesel S10, R$ 2.478,00 a R$ 5,90 o litro. Confirma?',
    data_hora: '2025-02-10T11:40:30-03:00',
  },
  {
    id: 'msg_07',
    periodo_id: 'per_101',
    de: 'agente',
    tipo: 'botoes',
    conteudo: 'Os dados estão certos?',
    opcoes_botoes: ['Está certo', 'Corrigir'],
    data_hora: '2025-02-10T11:40:32-03:00',
  },
  {
    id: 'msg_08',
    periodo_id: 'per_101',
    de: 'motorista',
    tipo: 'texto',
    conteudo: 'Está certo',
    data_hora: '2025-02-10T11:41:00-03:00',
  },
]
