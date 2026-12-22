// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.2'
  }
  public: {
    Tables: {
      abastecimento_arla: {
        Row: {
          cavalo_placa: string | null
          chave_acesso_nfe: string | null
          cnpj_emitente: string | null
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          data_emissao: string | null
          empresa_id: string
          foto_comprovante: string | null
          id: string
          km: number | null
          litros: number
          origem: Database['public']['Enums']['fonte_custo']
          pago_por: string
          periodo_id: string | null
          posto_nome: string | null
          preco_litro: number | null
          situacao: Database['public']['Enums']['situacao_lancamento']
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          cavalo_placa?: string | null
          chave_acesso_nfe?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          data_emissao?: string | null
          empresa_id: string
          foto_comprovante?: string | null
          id?: string
          km?: number | null
          litros: number
          origem?: Database['public']['Enums']['fonte_custo']
          pago_por?: string
          periodo_id?: string | null
          posto_nome?: string | null
          preco_litro?: number | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          valor_total: number
        }
        Update: {
          cavalo_placa?: string | null
          chave_acesso_nfe?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          data_emissao?: string | null
          empresa_id?: string
          foto_comprovante?: string | null
          id?: string
          km?: number | null
          litros?: number
          origem?: Database['public']['Enums']['fonte_custo']
          pago_por?: string
          periodo_id?: string | null
          posto_nome?: string | null
          preco_litro?: number | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: 'abastecimento_arla_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'abastecimento_arla_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      abastecimento_diesel: {
        Row: {
          cavalo_placa: string | null
          chave_acesso_nfe: string | null
          cnpj_emitente: string | null
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          data_emissao: string | null
          empresa_id: string
          foto_comprovante: string | null
          id: string
          km: number | null
          litros: number
          origem: Database['public']['Enums']['fonte_custo']
          pago_por: string
          periodo_id: string | null
          posto_id: string | null
          posto_nome: string | null
          preco_litro: number | null
          situacao: Database['public']['Enums']['situacao_lancamento']
          tanque_cheio: boolean
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          cavalo_placa?: string | null
          chave_acesso_nfe?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          data_emissao?: string | null
          empresa_id: string
          foto_comprovante?: string | null
          id?: string
          km?: number | null
          litros: number
          origem?: Database['public']['Enums']['fonte_custo']
          pago_por?: string
          periodo_id?: string | null
          posto_id?: string | null
          posto_nome?: string | null
          preco_litro?: number | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          tanque_cheio?: boolean
          valor_total: number
        }
        Update: {
          cavalo_placa?: string | null
          chave_acesso_nfe?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          data_emissao?: string | null
          empresa_id?: string
          foto_comprovante?: string | null
          id?: string
          km?: number | null
          litros?: number
          origem?: Database['public']['Enums']['fonte_custo']
          pago_por?: string
          periodo_id?: string | null
          posto_id?: string | null
          posto_nome?: string | null
          preco_litro?: number | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          tanque_cheio?: boolean
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: 'abastecimento_diesel_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'abastecimento_diesel_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'abastecimento_diesel_posto_id_fkey'
            columns: ['posto_id']
            isOneToOne: false
            referencedRelation: 'posto_combustivel'
            referencedColumns: ['id']
          },
        ]
      }
      adiantamento: {
        Row: {
          foto_comprovante: string | null
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          empresa_id: string
          id: string
          origem: Database['public']['Enums']['fonte_custo']
          periodo_id: string | null
          situacao: Database['public']['Enums']['situacao_lancamento']
          tipo: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          foto_comprovante?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          empresa_id: string
          id?: string
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          tipo?: string | null
          valor: number
        }
        Update: {
          foto_comprovante?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          empresa_id?: string
          id?: string
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          tipo?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: 'adiantamento_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'adiantamento_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      auditoria: {
        Row: {
          campo: string
          criado_em: string
          empresa_id: string
          id: string
          registro_id: string
          tabela: string
          usuario_id: string | null
          usuario_nome: string
          valor_antes: string | null
          valor_depois: string | null
        }
        ComputedFields: never
        Insert: {
          campo: string
          criado_em?: string
          empresa_id: string
          id?: string
          registro_id: string
          tabela: string
          usuario_id?: string | null
          usuario_nome: string
          valor_antes?: string | null
          valor_depois?: string | null
        }
        Update: {
          campo?: string
          criado_em?: string
          empresa_id?: string
          id?: string
          registro_id?: string
          tabela?: string
          usuario_id?: string | null
          usuario_nome?: string
          valor_antes?: string | null
          valor_depois?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'auditoria_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      caminhao: {
        Row: {
          ano: number
          apelido: string
          ativo: boolean
          atualizado_em: string
          capacidade_tanques_litros: number | null
          criado_em: string
          empresa_id: string
          id: string
          identificacao: string | null
          limite_tempo_carga_horas: number | null
          limite_tempo_descarga_horas: number | null
          linha_base_carregado_kml: number | null
          linha_base_vazio_kml: number | null
          media_referencia_kml: number | null
          modelo: string
          montadora: string
          motor: string | null
          motorista_principal_id: string | null
          placa: string
          sem_telemetria: boolean
          status: Database['public']['Enums']['status_veiculo']
          tipo: Database['public']['Enums']['tipo_veiculo']
          tolerancia_percentual: number | null
        }
        ComputedFields: never
        Insert: {
          ano: number
          apelido: string
          ativo?: boolean
          atualizado_em?: string
          capacidade_tanques_litros?: number | null
          criado_em?: string
          empresa_id: string
          id?: string
          identificacao?: string | null
          limite_tempo_carga_horas?: number | null
          limite_tempo_descarga_horas?: number | null
          linha_base_carregado_kml?: number | null
          linha_base_vazio_kml?: number | null
          media_referencia_kml?: number | null
          modelo: string
          montadora: string
          motor?: string | null
          motorista_principal_id?: string | null
          placa: string
          sem_telemetria?: boolean
          status?: Database['public']['Enums']['status_veiculo']
          tipo?: Database['public']['Enums']['tipo_veiculo']
          tolerancia_percentual?: number | null
        }
        Update: {
          ano?: number
          apelido?: string
          ativo?: boolean
          atualizado_em?: string
          capacidade_tanques_litros?: number | null
          criado_em?: string
          empresa_id?: string
          id?: string
          identificacao?: string | null
          limite_tempo_carga_horas?: number | null
          limite_tempo_descarga_horas?: number | null
          linha_base_carregado_kml?: number | null
          linha_base_vazio_kml?: number | null
          media_referencia_kml?: number | null
          modelo?: string
          montadora?: string
          motor?: string | null
          motorista_principal_id?: string | null
          placa?: string
          sem_telemetria?: boolean
          status?: Database['public']['Enums']['status_veiculo']
          tipo?: Database['public']['Enums']['tipo_veiculo']
          tolerancia_percentual?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'caminhao_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      categoria_despesa: {
        Row: {
          ativo: boolean
          empresa_id: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          empresa_id: string
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          empresa_id?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: 'categoria_despesa_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      checklist_registro: {
        Row: {
          criado_em: string
          data_hora: string
          divergencias_detectadas: Json | null
          empresa_id: string
          id: string
          itens: NonNullable<Json>
          motorista_id: string | null
          motorista_nome: string | null
          periodo_id: string | null
          tipo: Database['public']['Enums']['tipo_checklist']
          veiculo_placa: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          data_hora?: string
          divergencias_detectadas?: Json | null
          empresa_id: string
          id?: string
          itens?: NonNullable<Json>
          motorista_id?: string | null
          motorista_nome?: string | null
          periodo_id?: string | null
          tipo: Database['public']['Enums']['tipo_checklist']
          veiculo_placa: string
        }
        Update: {
          criado_em?: string
          data_hora?: string
          divergencias_detectadas?: Json | null
          empresa_id?: string
          id?: string
          itens?: NonNullable<Json>
          motorista_id?: string | null
          motorista_nome?: string | null
          periodo_id?: string | null
          tipo?: Database['public']['Enums']['tipo_checklist']
          veiculo_placa?: string
        }
        Relationships: [
          {
            foreignKeyName: 'checklist_registro_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'checklist_registro_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'checklist_registro_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      decisao_cliente: {
        Row: {
          criado_em: string
          empresa_id: string
          etiqueta: string | null
          excecao_id: string | null
          explicacao: string | null
          id: string
          opcoes: NonNullable<Json>
          respondido_em: string | null
          resposta: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          empresa_id: string
          etiqueta?: string | null
          excecao_id?: string | null
          explicacao?: string | null
          id?: string
          opcoes?: NonNullable<Json>
          respondido_em?: string | null
          resposta?: string | null
          titulo: string
        }
        Update: {
          criado_em?: string
          empresa_id?: string
          etiqueta?: string | null
          excecao_id?: string | null
          explicacao?: string | null
          id?: string
          opcoes?: NonNullable<Json>
          respondido_em?: string | null
          resposta?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'decisao_cliente_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'decisao_cliente_excecao_id_fkey'
            columns: ['excecao_id']
            isOneToOne: false
            referencedRelation: 'excecao'
            referencedColumns: ['id']
          },
        ]
      }
      despesa_viagem: {
        Row: {
          categoria: string | null
          cavalo_placa: string | null
          chave_acesso_nfe: string | null
          cnpj_emitente: string | null
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          data_emissao: string | null
          descricao: string | null
          empresa_id: string
          foto_comprovante: string | null
          id: string
          motorista_id: string | null
          origem: Database['public']['Enums']['fonte_custo']
          periodo_id: string | null
          situacao: Database['public']['Enums']['situacao_lancamento']
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          cavalo_placa?: string | null
          chave_acesso_nfe?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          data_emissao?: string | null
          descricao?: string | null
          empresa_id: string
          foto_comprovante?: string | null
          id?: string
          motorista_id?: string | null
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          valor: number
        }
        Update: {
          categoria?: string | null
          cavalo_placa?: string | null
          chave_acesso_nfe?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          data_emissao?: string | null
          descricao?: string | null
          empresa_id?: string
          foto_comprovante?: string | null
          id?: string
          motorista_id?: string | null
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: 'despesa_viagem_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'despesa_viagem_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'despesa_viagem_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      diaria_dia: {
        Row: {
          data: string
          empresa_id: string
          id: string
          observacao: string | null
          periodo_id: string
          tabela_diaria_nome: string | null
          tipo: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          data: string
          empresa_id: string
          id?: string
          observacao?: string | null
          periodo_id: string
          tabela_diaria_nome?: string | null
          tipo?: string
          valor?: number
        }
        Update: {
          data?: string
          empresa_id?: string
          id?: string
          observacao?: string | null
          periodo_id?: string
          tabela_diaria_nome?: string | null
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: 'diaria_dia_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'diaria_dia_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      diaria_tabela: {
        Row: {
          ativo: boolean
          empresa_id: string
          id: string
          nome: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          empresa_id: string
          id?: string
          nome: string
          valor: number
        }
        Update: {
          ativo?: boolean
          empresa_id?: string
          id?: string
          nome?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: 'diaria_tabela_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      documento: {
        Row: {
          arquivo: string | null
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          empresa_id: string
          id: string
          motorista_id: string | null
          numero: string | null
          observacao: string | null
          status: Database['public']['Enums']['status_documento']
          tipo: Database['public']['Enums']['tipo_documento']
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo?: string | null
          atualizado_em?: string
          caminhao_id?: string | null
          criado_em?: string
          empresa_id: string
          id?: string
          motorista_id?: string | null
          numero?: string | null
          observacao?: string | null
          status?: Database['public']['Enums']['status_documento']
          tipo: Database['public']['Enums']['tipo_documento']
          vencimento?: string | null
        }
        Update: {
          arquivo?: string | null
          atualizado_em?: string
          caminhao_id?: string | null
          criado_em?: string
          empresa_id?: string
          id?: string
          motorista_id?: string | null
          numero?: string | null
          observacao?: string | null
          status?: Database['public']['Enums']['status_documento']
          tipo?: Database['public']['Enums']['tipo_documento']
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'documento_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'documento_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'documento_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      empresa: {
        Row: {
          ativo: boolean
          atualizado_em: string
          cidade_uf: string | null
          cnpj: string | null
          criado_em: string
          fator_co2_kg_por_litro: number
          id: string
          limite_abastecimento_percentual: number
          limite_consumo_percentual: number
          limite_dias_sem_lancamento: number
          limite_dias_sem_telemetria: number
          limite_marcha_lenta_min_dia: number
          logotipo_url: string | null
          modo: string
          nome: string
          peso_aceleracoes: number
          peso_banguela: number
          peso_consumo: number
          peso_frenagens: number
          peso_marcha_lenta: number
          peso_rpm: number
          peso_velocidade: number
          preco_diesel_referencia: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          atualizado_em?: string
          cidade_uf?: string | null
          cnpj?: string | null
          criado_em?: string
          fator_co2_kg_por_litro?: number
          id?: string
          limite_abastecimento_percentual?: number
          limite_consumo_percentual?: number
          limite_dias_sem_lancamento?: number
          limite_dias_sem_telemetria?: number
          limite_marcha_lenta_min_dia?: number
          logotipo_url?: string | null
          modo?: string
          nome: string
          peso_aceleracoes?: number
          peso_banguela?: number
          peso_consumo?: number
          peso_frenagens?: number
          peso_marcha_lenta?: number
          peso_rpm?: number
          peso_velocidade?: number
          preco_diesel_referencia?: number
        }
        Update: {
          ativo?: boolean
          atualizado_em?: string
          cidade_uf?: string | null
          cnpj?: string | null
          criado_em?: string
          fator_co2_kg_por_litro?: number
          id?: string
          limite_abastecimento_percentual?: number
          limite_consumo_percentual?: number
          limite_dias_sem_lancamento?: number
          limite_dias_sem_telemetria?: number
          limite_marcha_lenta_min_dia?: number
          logotipo_url?: string | null
          modo?: string
          nome?: string
          peso_aceleracoes?: number
          peso_banguela?: number
          peso_consumo?: number
          peso_frenagens?: number
          peso_marcha_lenta?: number
          peso_rpm?: number
          peso_velocidade?: number
          preco_diesel_referencia?: number
        }
        Relationships: []
      }
      evento_telemetria: {
        Row: {
          caminhao_id: string | null
          data_hora: string
          duracao_min: number | null
          empresa_id: string
          id: string
          local: string | null
          motorista_id: string | null
          tipo: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          caminhao_id?: string | null
          data_hora: string
          duracao_min?: number | null
          empresa_id: string
          id?: string
          local?: string | null
          motorista_id?: string | null
          tipo: string
          valor?: number | null
        }
        Update: {
          caminhao_id?: string | null
          data_hora?: string
          duracao_min?: number | null
          empresa_id?: string
          id?: string
          local?: string | null
          motorista_id?: string | null
          tipo?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'evento_telemetria_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'evento_telemetria_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'evento_telemetria_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      excecao: {
        Row: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }
        ComputedFields: never
        Insert: {
          acao_sugerida?: string | null
          agente?: Database['public']['Enums']['tipo_agente']
          atualizado_em?: string
          caminhao_id?: string | null
          criado_em?: string
          descricao: string
          empresa_id: string
          historico?: NonNullable<Json>
          id?: string
          impacto_mensal?: number | null
          motorista_id?: string | null
          prazo?: string | null
          resolucao?: string | null
          responsavel?: string | null
          status?: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }
        Update: {
          acao_sugerida?: string | null
          agente?: Database['public']['Enums']['tipo_agente']
          atualizado_em?: string
          caminhao_id?: string | null
          criado_em?: string
          descricao?: string
          empresa_id?: string
          historico?: NonNullable<Json>
          id?: string
          impacto_mensal?: number | null
          motorista_id?: string | null
          prazo?: string | null
          resolucao?: string | null
          responsavel?: string | null
          status?: Database['public']['Enums']['status_excecao']
          tipo?: Database['public']['Enums']['tipo_excecao']
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'excecao_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'excecao_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'excecao_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      item_checklist_config: {
        Row: {
          ativo: boolean
          empresa_id: string
          foto_obrigatoria: boolean
          id: string
          nome: string
          ordem: number
          tipo_veiculo: Database['public']['Enums']['tipo_veiculo']
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          empresa_id: string
          foto_obrigatoria?: boolean
          id?: string
          nome: string
          ordem?: number
          tipo_veiculo?: Database['public']['Enums']['tipo_veiculo']
        }
        Update: {
          ativo?: boolean
          empresa_id?: string
          foto_obrigatoria?: boolean
          id?: string
          nome?: string
          ordem?: number
          tipo_veiculo?: Database['public']['Enums']['tipo_veiculo']
        }
        Relationships: [
          {
            foreignKeyName: 'item_checklist_config_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      linha_base: {
        Row: {
          caminhao_id: string
          criado_em: string
          custo_km_referencia: number | null
          empresa_id: string
          id: string
          kml_carregado: number | null
          kml_vazio: number | null
          periodo: string
        }
        ComputedFields: never
        Insert: {
          caminhao_id: string
          criado_em?: string
          custo_km_referencia?: number | null
          empresa_id: string
          id?: string
          kml_carregado?: number | null
          kml_vazio?: number | null
          periodo: string
        }
        Update: {
          caminhao_id?: string
          criado_em?: string
          custo_km_referencia?: number | null
          empresa_id?: string
          id?: string
          kml_carregado?: number | null
          kml_vazio?: number | null
          periodo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'linha_base_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'linha_base_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      livro_custo: {
        Row: {
          caminhao_id: string | null
          cancelado_motivo: string | null
          categoria: Database['public']['Enums']['categoria_custo']
          chave_nota: string | null
          cnpj_emitente: string | null
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          descricao: string | null
          empresa_id: string
          fonte: Database['public']['Enums']['fonte_custo']
          id: string
          km: number | null
          lancamento_origem_id: string | null
          lancamento_origem_tipo: string | null
          link_comprovante: string | null
          litros: number | null
          motorista_id: string | null
          origem: Database['public']['Enums']['origem_custo']
          situacao: Database['public']['Enums']['situacao_custo']
          valor: number
        }
        ComputedFields: never
        Insert: {
          caminhao_id?: string | null
          cancelado_motivo?: string | null
          categoria: Database['public']['Enums']['categoria_custo']
          chave_nota?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          descricao?: string | null
          empresa_id: string
          fonte?: Database['public']['Enums']['fonte_custo']
          id?: string
          km?: number | null
          lancamento_origem_id?: string | null
          lancamento_origem_tipo?: string | null
          link_comprovante?: string | null
          litros?: number | null
          motorista_id?: string | null
          origem?: Database['public']['Enums']['origem_custo']
          situacao?: Database['public']['Enums']['situacao_custo']
          valor: number
        }
        Update: {
          caminhao_id?: string | null
          cancelado_motivo?: string | null
          categoria?: Database['public']['Enums']['categoria_custo']
          chave_nota?: string | null
          cnpj_emitente?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          descricao?: string | null
          empresa_id?: string
          fonte?: Database['public']['Enums']['fonte_custo']
          id?: string
          km?: number | null
          lancamento_origem_id?: string | null
          lancamento_origem_tipo?: string | null
          link_comprovante?: string | null
          litros?: number | null
          motorista_id?: string | null
          origem?: Database['public']['Enums']['origem_custo']
          situacao?: Database['public']['Enums']['situacao_custo']
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: 'livro_custo_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'livro_custo_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'livro_custo_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      mensagem_whatsapp: {
        Row: {
          conteudo: string
          data_hora: string
          de: string
          empresa_id: string
          foto_url: string | null
          id: string
          opcoes_botoes: Json | null
          periodo_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          data_hora?: string
          de: string
          empresa_id: string
          foto_url?: string | null
          id?: string
          opcoes_botoes?: Json | null
          periodo_id?: string | null
          tipo?: string
        }
        Update: {
          conteudo?: string
          data_hora?: string
          de?: string
          empresa_id?: string
          foto_url?: string | null
          id?: string
          opcoes_botoes?: Json | null
          periodo_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'mensagem_whatsapp_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'mensagem_whatsapp_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      motivo_mov_pneu: {
        Row: {
          ativo: boolean
          empresa_id: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          empresa_id: string
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          empresa_id?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: 'motivo_mov_pneu_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      motorista: {
        Row: {
          apelido: string | null
          ativo: boolean
          atualizado_em: string
          codigo: string
          criado_em: string
          empresa_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          apelido?: string | null
          ativo?: boolean
          atualizado_em?: string
          codigo: string
          criado_em?: string
          empresa_id: string
          id?: string
        }
        Update: {
          apelido?: string | null
          ativo?: boolean
          atualizado_em?: string
          codigo?: string
          criado_em?: string
          empresa_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'motorista_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      motorista_contato: {
        Row: {
          cpf: string | null
          empresa_id: string
          motorista_id: string
          nome: string
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          cpf?: string | null
          empresa_id: string
          motorista_id: string
          nome: string
          telefone?: string | null
        }
        Update: {
          cpf?: string | null
          empresa_id?: string
          motorista_id?: string
          nome?: string
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'motorista_contato_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'motorista_contato_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: true
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      movimentacao_pneu: {
        Row: {
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          empresa_id: string
          foto_pneu_entra: string | null
          foto_pneu_sai: string | null
          id: string
          km_no_momento: number | null
          motivo: Database['public']['Enums']['tipo_mov_pneu']
          numero_fogo: string
          observacao: string | null
          origem: Database['public']['Enums']['fonte_custo']
          periodo_id: string | null
          placa_anterior: string | null
          placa_atual: string | null
          pneu_cadastrado: boolean
          posicao_anterior: string | null
          posicao_atual: string | null
          situacao: Database['public']['Enums']['situacao_lancamento']
        }
        ComputedFields: never
        Insert: {
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          empresa_id: string
          foto_pneu_entra?: string | null
          foto_pneu_sai?: string | null
          id?: string
          km_no_momento?: number | null
          motivo?: Database['public']['Enums']['tipo_mov_pneu']
          numero_fogo: string
          observacao?: string | null
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string | null
          placa_anterior?: string | null
          placa_atual?: string | null
          pneu_cadastrado?: boolean
          posicao_anterior?: string | null
          posicao_atual?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
        }
        Update: {
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          empresa_id?: string
          foto_pneu_entra?: string | null
          foto_pneu_sai?: string | null
          id?: string
          km_no_momento?: number | null
          motivo?: Database['public']['Enums']['tipo_mov_pneu']
          numero_fogo?: string
          observacao?: string | null
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string | null
          placa_anterior?: string | null
          placa_atual?: string | null
          pneu_cadastrado?: boolean
          posicao_anterior?: string | null
          posicao_atual?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
        }
        Relationships: [
          {
            foreignKeyName: 'movimentacao_pneu_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'movimentacao_pneu_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
      multa: {
        Row: {
          arquivo: string | null
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          data_hora: string
          empresa_id: string
          id: string
          infracao: string
          local: string | null
          motorista_id: string | null
          observacao: string | null
          prazo_indicacao: string | null
          status: Database['public']['Enums']['status_multa']
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          arquivo?: string | null
          atualizado_em?: string
          caminhao_id?: string | null
          criado_em?: string
          data_hora: string
          empresa_id: string
          id?: string
          infracao: string
          local?: string | null
          motorista_id?: string | null
          observacao?: string | null
          prazo_indicacao?: string | null
          status?: Database['public']['Enums']['status_multa']
          valor?: number | null
        }
        Update: {
          arquivo?: string | null
          atualizado_em?: string
          caminhao_id?: string | null
          criado_em?: string
          data_hora?: string
          empresa_id?: string
          id?: string
          infracao?: string
          local?: string | null
          motorista_id?: string | null
          observacao?: string | null
          prazo_indicacao?: string | null
          status?: Database['public']['Enums']['status_multa']
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'multa_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'multa_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'multa_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      periodo_viagens: {
        Row: {
          teste: boolean
          atualizado_em: string
          cavalo_placa: string
          checklist_entrada_id: string | null
          checklist_saida_id: string | null
          criado_em: string
          data_hora_final: string | null
          data_hora_inicial: string
          empresa_id: string
          id: string
          km_chegada: number | null
          km_saida: number
          motorista_id: string | null
          motorista_nome: string | null
          observacoes_cavalo: string | null
          observacoes_reboque01: string | null
          observacoes_reboque02: string | null
          prestacao_numero: number | null
          reboque01_placa: string | null
          reboque02_placa: string | null
          saldo_anterior: number
          status: Database['public']['Enums']['status_periodo']
          tanque_cheio_chegada: boolean | null
          tanque_cheio_saida: boolean
        }
        ComputedFields: never
        Insert: {
          teste?: boolean
          atualizado_em?: string
          cavalo_placa: string
          checklist_entrada_id?: string | null
          checklist_saida_id?: string | null
          criado_em?: string
          data_hora_final?: string | null
          data_hora_inicial?: string
          empresa_id: string
          id?: string
          km_chegada?: number | null
          km_saida: number
          motorista_id?: string | null
          motorista_nome?: string | null
          observacoes_cavalo?: string | null
          observacoes_reboque01?: string | null
          observacoes_reboque02?: string | null
          prestacao_numero?: number | null
          reboque01_placa?: string | null
          reboque02_placa?: string | null
          saldo_anterior?: number
          status?: Database['public']['Enums']['status_periodo']
          tanque_cheio_chegada?: boolean | null
          tanque_cheio_saida?: boolean
        }
        Update: {
          teste?: boolean
          atualizado_em?: string
          cavalo_placa?: string
          checklist_entrada_id?: string | null
          checklist_saida_id?: string | null
          criado_em?: string
          data_hora_final?: string | null
          data_hora_inicial?: string
          empresa_id?: string
          id?: string
          km_chegada?: number | null
          km_saida?: number
          motorista_id?: string | null
          motorista_nome?: string | null
          observacoes_cavalo?: string | null
          observacoes_reboque01?: string | null
          observacoes_reboque02?: string | null
          prestacao_numero?: number | null
          reboque01_placa?: string | null
          reboque02_placa?: string | null
          saldo_anterior?: number
          status?: Database['public']['Enums']['status_periodo']
          tanque_cheio_chegada?: boolean | null
          tanque_cheio_saida?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'periodo_viagens_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'periodo_viagens_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      pneu: {
        Row: {
          criado_em: string
          data_ultima_movimentacao: string | null
          empresa_id: string
          id: string
          km_atual: number | null
          marca: string | null
          modelo: string | null
          numero_fogo: string
          posicao_atual: string | null
          situacao: Database['public']['Enums']['situacao_lancamento']
          status: Database['public']['Enums']['status_pneu']
          sulco_mm: number | null
          veiculo_id: string | null
          veiculo_placa: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          data_ultima_movimentacao?: string | null
          empresa_id: string
          id?: string
          km_atual?: number | null
          marca?: string | null
          modelo?: string | null
          numero_fogo: string
          posicao_atual?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          status?: Database['public']['Enums']['status_pneu']
          sulco_mm?: number | null
          veiculo_id?: string | null
          veiculo_placa?: string | null
        }
        Update: {
          criado_em?: string
          data_ultima_movimentacao?: string | null
          empresa_id?: string
          id?: string
          km_atual?: number | null
          marca?: string | null
          modelo?: string | null
          numero_fogo?: string
          posicao_atual?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          status?: Database['public']['Enums']['status_pneu']
          sulco_mm?: number | null
          veiculo_id?: string | null
          veiculo_placa?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'pneu_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'pneu_veiculo_id_fkey'
            columns: ['veiculo_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
        ]
      }
      posto_combustivel: {
        Row: {
          ativo: boolean
          cidade_uf: string | null
          conveniado: boolean
          empresa_id: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cidade_uf?: string | null
          conveniado?: boolean
          empresa_id: string
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          cidade_uf?: string | null
          conveniado?: boolean
          empresa_id?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: 'posto_combustivel_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      telemetria_diaria: {
        Row: {
          aceleracoes_bruscas_qtd: number | null
          banguela_qtd: number | null
          caminhao_id: string
          criado_em: string
          data: string
          empresa_id: string
          excesso_rpm_min: number | null
          excesso_velocidade_qtd: number | null
          frenagens_bruscas_qtd: number | null
          id: string
          importacao_id: string | null
          km: number | null
          kml: number | null
          litros: number | null
          marcha_lenta_min: number | null
          motorista_id: string | null
          tempo_parado_ligado_min: number | null
        }
        ComputedFields: never
        Insert: {
          aceleracoes_bruscas_qtd?: number | null
          banguela_qtd?: number | null
          caminhao_id: string
          criado_em?: string
          data: string
          empresa_id: string
          excesso_rpm_min?: number | null
          excesso_velocidade_qtd?: number | null
          frenagens_bruscas_qtd?: number | null
          id?: string
          importacao_id?: string | null
          km?: number | null
          kml?: number | null
          litros?: number | null
          marcha_lenta_min?: number | null
          motorista_id?: string | null
          tempo_parado_ligado_min?: number | null
        }
        Update: {
          aceleracoes_bruscas_qtd?: number | null
          banguela_qtd?: number | null
          caminhao_id?: string
          criado_em?: string
          data?: string
          empresa_id?: string
          excesso_rpm_min?: number | null
          excesso_velocidade_qtd?: number | null
          frenagens_bruscas_qtd?: number | null
          id?: string
          importacao_id?: string | null
          km?: number | null
          kml?: number | null
          litros?: number | null
          marcha_lenta_min?: number | null
          motorista_id?: string | null
          tempo_parado_ligado_min?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'telemetria_diaria_caminhao_id_fkey'
            columns: ['caminhao_id']
            isOneToOne: false
            referencedRelation: 'caminhao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'telemetria_diaria_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'telemetria_diaria_importacao_id_fkey'
            columns: ['importacao_id']
            isOneToOne: false
            referencedRelation: 'telemetria_importacao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'telemetria_diaria_motorista_id_fkey'
            columns: ['motorista_id']
            isOneToOne: false
            referencedRelation: 'motorista'
            referencedColumns: ['id']
          },
        ]
      }
      telemetria_importacao: {
        Row: {
          criado_em: string
          data_referencia: string | null
          empresa_id: string
          erros: Json | null
          id: string
          importado_por: string | null
          linhas_erro: number
          linhas_lidas: number
          mapeamento: Json | null
          nome_arquivo: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          data_referencia?: string | null
          empresa_id: string
          erros?: Json | null
          id?: string
          importado_por?: string | null
          linhas_erro?: number
          linhas_lidas?: number
          mapeamento?: Json | null
          nome_arquivo: string
        }
        Update: {
          criado_em?: string
          data_referencia?: string | null
          empresa_id?: string
          erros?: Json | null
          id?: string
          importado_por?: string | null
          linhas_erro?: number
          linhas_lidas?: number
          mapeamento?: Json | null
          nome_arquivo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'telemetria_importacao_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      tipo_adiantamento: {
        Row: {
          ativo: boolean
          empresa_id: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          empresa_id: string
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          empresa_id?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tipo_adiantamento_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      usuario_app: {
        Row: {
          acesso: Database['public']['Enums']['perfil_acesso']
          ativo: boolean
          criado_em: string
          email: string
          empresa_id: string | null
          id: string
          motorista_id: string | null
          nome: string
          perfil: Database['public']['Enums']['perfil_usuario_app']
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          acesso?: Database['public']['Enums']['perfil_acesso']
          ativo?: boolean
          criado_em?: string
          email: string
          empresa_id?: string | null
          id: string
          motorista_id?: string | null
          nome: string
          perfil?: Database['public']['Enums']['perfil_usuario_app']
          telefone?: string | null
        }
        Update: {
          acesso?: Database['public']['Enums']['perfil_acesso']
          ativo?: boolean
          criado_em?: string
          email?: string
          empresa_id?: string | null
          id?: string
          motorista_id?: string | null
          nome?: string
          perfil?: Database['public']['Enums']['perfil_usuario_app']
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'usuario_app_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
        ]
      }
      viagem_carga: {
        Row: {
          foto_comprovante: string | null
          chave_acesso_nfe: string | null
          chegada_base_carregar: string | null
          chegada_destino_descarregar: string | null
          conferido_em: string | null
          conferido_por: string | null
          criado_em: string
          criado_por: string | null
          data: string
          empresa_destinataria: string | null
          empresa_id: string
          empresa_remetente: string | null
          id: string
          numero_nf: string | null
          origem: Database['public']['Enums']['fonte_custo']
          periodo_id: string
          produto: string | null
          quantidade: number | null
          saida_base_carregado: string | null
          situacao: Database['public']['Enums']['situacao_lancamento']
          termino_descarregamento: string | null
          unidade: string | null
          valor_total_produto: number | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Insert: {
          foto_comprovante?: string | null
          chave_acesso_nfe?: string | null
          chegada_base_carregar?: string | null
          chegada_destino_descarregar?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data: string
          empresa_destinataria?: string | null
          empresa_id: string
          empresa_remetente?: string | null
          id?: string
          numero_nf?: string | null
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id: string
          produto?: string | null
          quantidade?: number | null
          saida_base_carregado?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          termino_descarregamento?: string | null
          unidade?: string | null
          valor_total_produto?: number | null
          valor_unitario?: number | null
        }
        Update: {
          foto_comprovante?: string | null
          chave_acesso_nfe?: string | null
          chegada_base_carregar?: string | null
          chegada_destino_descarregar?: string | null
          conferido_em?: string | null
          conferido_por?: string | null
          criado_em?: string
          criado_por?: string | null
          data?: string
          empresa_destinataria?: string | null
          empresa_id?: string
          empresa_remetente?: string | null
          id?: string
          numero_nf?: string | null
          origem?: Database['public']['Enums']['fonte_custo']
          periodo_id?: string
          produto?: string | null
          quantidade?: number | null
          saida_base_carregado?: string | null
          situacao?: Database['public']['Enums']['situacao_lancamento']
          termino_descarregamento?: string | null
          unidade?: string | null
          valor_total_produto?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'viagem_carga_empresa_id_fkey'
            columns: ['empresa_id']
            isOneToOne: false
            referencedRelation: 'empresa'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'viagem_carga_periodo_id_fkey'
            columns: ['periodo_id']
            isOneToOne: false
            referencedRelation: 'periodo_viagens'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acerto_periodo: {
        Args: { p_periodo: string }
        Returns: {
          saldo_anterior: number
          total_adiantamentos: number
          credito: number
          total_diarias: number
          total_despesas: number
          total_combustivel_pago_motorista: number
          total_abater: number
          resultado: number
          texto: string
        }[]
      }
      avaliar_excecoes: { Args: Record<PropertyKey, never>; Returns: number }
      motor_excecoes_abastecimento: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'excecao'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      motor_excecoes_consumo: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'excecao'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      motor_excecoes_documentos: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'excecao'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      motor_excecoes_marcha_lenta: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'excecao'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      motor_excecoes_multas: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'excecao'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      motor_excecoes_telemetria_sem_dados: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao_sugerida: string | null
          agente: Database['public']['Enums']['tipo_agente']
          atualizado_em: string
          caminhao_id: string | null
          criado_em: string
          descricao: string
          empresa_id: string
          historico: NonNullable<Json>
          id: string
          impacto_mensal: number | null
          motorista_id: string | null
          prazo: string | null
          resolucao: string | null
          responsavel: string | null
          status: Database['public']['Enums']['status_excecao']
          tipo: Database['public']['Enums']['tipo_excecao']
          titulo: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'excecao'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      perfil_do_usuario: {
        Args: Record<PropertyKey, never>
        Returns: {
          acesso: Database['public']['Enums']['perfil_acesso']
          empresa_id: string
        }[]
      }
      pode_ver_empresa: { Args: { p_empresa_id: string }; Returns: boolean }
    }
    Enums: {
      categoria_custo:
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
      fonte_custo:
        | 'lido_de_foto_pela_ia'
        | 'digitado_pelo_motorista'
        | 'lancado_pelo_gestor'
        | 'nota_fiscal_importada'
        | 'importacao_de_planilha'
      origem_custo: 'viagem' | 'patio' | 'administrativo'
      perfil_acesso: 'cliente' | 'equipe'
      perfil_usuario_app: 'gestor' | 'conferente' | 'motorista' | 'equipe_vetorfrota'
      situacao_custo: 'a_conferir' | 'conferido' | 'cancelado'
      situacao_lancamento: 'a_conferir' | 'conferido' | 'cancelado'
      status_documento: 'vigente' | 'vencendo' | 'vencido' | 'renovado'
      status_excecao:
        | 'aberta'
        | 'com_a_equipe'
        | 'aguardando_o_cliente'
        | 'resolvida'
        | 'descartada'
      status_fechamento: 'rascunho' | 'validado' | 'enviado'
      status_item_checklist: 'conforme' | 'nao_conforme' | 'ausente' | 'nao_verificado'
      status_multa: 'aguardando_indicacao' | 'indicada' | 'paga' | 'recorrida' | 'arquivada'
      status_periodo: 'aberto' | 'em_conferencia' | 'fechado'
      status_pneu: 'em_uso' | 'estoque' | 'recapagem' | 'descartado'
      status_veiculo: 'ativo' | 'parado' | 'vendido'
      tipo_agente: 'motorista' | 'patio' | 'telemetria' | 'administrativo' | 'fechamento'
      tipo_checklist: 'entrada' | 'saida'
      tipo_documento:
        | 'crlv'
        | 'licenciamento'
        | 'ipva'
        | 'seguro'
        | 'rntrc_antt'
        | 'aet'
        | 'inspecao_tanque'
        | 'ficha_emergencia'
        | 'tacografo'
        | 'mopp'
        | 'cnh'
      tipo_excecao:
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
      tipo_mov_pneu: 'furo' | 'rodizio' | 'estouro' | 'desgaste' | 'outro'
      tipo_veiculo: 'cavalo' | 'reboque'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      categoria_custo: [
        'diesel',
        'arla',
        'manutencao',
        'pneus',
        'despesa_de_viagem',
        'diaria',
        'documentos_e_taxas',
        'seguro',
        'multa',
        'outros',
      ],
      fonte_custo: [
        'lido_de_foto_pela_ia',
        'digitado_pelo_motorista',
        'lancado_pelo_gestor',
        'nota_fiscal_importada',
        'importacao_de_planilha',
      ],
      origem_custo: ['viagem', 'patio', 'administrativo'],
      perfil_acesso: ['cliente', 'equipe'],
      perfil_usuario_app: ['gestor', 'conferente', 'motorista', 'equipe_vetorfrota'],
      situacao_custo: ['a_conferir', 'conferido', 'cancelado'],
      situacao_lancamento: ['a_conferir', 'conferido', 'cancelado'],
      status_documento: ['vigente', 'vencendo', 'vencido', 'renovado'],
      status_excecao: ['aberta', 'com_a_equipe', 'aguardando_o_cliente', 'resolvida', 'descartada'],
      status_fechamento: ['rascunho', 'validado', 'enviado'],
      status_item_checklist: ['conforme', 'nao_conforme', 'ausente', 'nao_verificado'],
      status_multa: ['aguardando_indicacao', 'indicada', 'paga', 'recorrida', 'arquivada'],
      status_periodo: ['aberto', 'em_conferencia', 'fechado'],
      status_pneu: ['em_uso', 'estoque', 'recapagem', 'descartado'],
      status_veiculo: ['ativo', 'parado', 'vendido'],
      tipo_agente: ['motorista', 'patio', 'telemetria', 'administrativo', 'fechamento'],
      tipo_checklist: ['entrada', 'saida'],
      tipo_documento: [
        'crlv',
        'licenciamento',
        'ipva',
        'seguro',
        'rntrc_antt',
        'aet',
        'inspecao_tanque',
        'ficha_emergencia',
        'tacografo',
        'mopp',
        'cnh',
      ],
      tipo_excecao: [
        'consumo',
        'abastecimento',
        'marcha_lenta',
        'conducao',
        'documento',
        'multa',
        'prestacao_de_contas',
        'telemetria_sem_dados',
        'manutencao',
        'outro',
      ],
      tipo_mov_pneu: ['furo', 'rodizio', 'estouro', 'desgaste', 'outro'],
      tipo_veiculo: ['cavalo', 'reboque'],
    },
  },
} as const
