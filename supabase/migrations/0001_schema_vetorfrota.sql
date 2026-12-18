-- Migração 0001 — VetorFrota — Gestão de Frota
-- Schema completo Fase A: perfis cliente × equipe VetorFrota, empresa_id em todas
-- as tabelas e RLS. Sem apagar nada: cancelamento é situacao = 'cancelado'.

-- ============================== ENUMS ==============================
create type public.perfil_acesso as enum ('cliente', 'equipe');
create type public.perfil_usuario_app as enum ('gestor', 'conferente', 'motorista', 'equipe_vetorfrota');
create type public.status_veiculo as enum ('ativo', 'parado', 'vendido');
create type public.tipo_veiculo as enum ('cavalo', 'reboque');
create type public.categoria_custo as enum (
  'diesel', 'arla', 'manutencao', 'pneus', 'despesa_de_viagem',
  'diaria', 'documentos_e_taxas', 'seguro', 'multa', 'outros'
);
create type public.origem_custo as enum ('viagem', 'patio', 'administrativo');
create type public.fonte_custo as enum (
  'lido_de_foto_pela_ia', 'digitado_pelo_motorista', 'lancado_pelo_gestor',
  'nota_fiscal_importada', 'importacao_de_planilha'
);
create type public.situacao_custo as enum ('a_conferir', 'conferido', 'cancelado');
create type public.situacao_lancamento as enum ('a_conferir', 'conferido', 'cancelado');
create type public.status_periodo as enum ('aberto', 'em_conferencia', 'fechado');
create type public.tipo_checklist as enum ('entrada', 'saida');
create type public.status_item_checklist as enum ('conforme', 'nao_conforme', 'ausente', 'nao_verificado');
create type public.status_pneu as enum ('em_uso', 'estoque', 'recapagem', 'descartado');
create type public.tipo_mov_pneu as enum ('furo', 'rodizio', 'estouro', 'desgaste', 'outro');
create type public.status_excecao as enum ('aberta', 'com_a_equipe', 'aguardando_o_cliente', 'resolvida', 'descartada');
create type public.tipo_excecao as enum (
  'consumo', 'abastecimento', 'marcha_lenta', 'conducao', 'documento',
  'multa', 'prestacao_de_contas', 'telemetria_sem_dados', 'manutencao', 'outro'
);
create type public.tipo_agente as enum (
  'motorista', 'patio', 'telemetria', 'administrativo', 'fechamento'
);
create type public.status_fechamento as enum ('rascunho', 'validado', 'enviado');

-- ============================== EMPRESAS ==============================
create table public.empresa (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cnpj text,
  cidade_uf text,
  logotipo_url text,
  modo text not null default 'sem_telemetria' check (modo in ('com_telemetria', 'sem_telemetria')),
  preco_diesel_referencia numeric(10, 2) not null default 6.00,
  fator_co2_kg_por_litro numeric(6, 2) not null default 2.60,
  -- limites das exceções (editáveis em Configurações)
  limite_consumo_percentual numeric(5, 1) not null default 8.0,
  limite_abastecimento_percentual numeric(5, 1) not null default 5.0,
  limite_marcha_lenta_min_dia integer not null default 30,
  limite_dias_sem_telemetria integer not null default 2,
  limite_dias_sem_lancamento integer not null default 3,
  -- pesos da nota do motorista (soma livre; normalizados no cálculo)
  peso_consumo numeric(5, 2) not null default 1.00,
  peso_marcha_lenta numeric(5, 2) not null default 1.00,
  peso_rpm numeric(5, 2) not null default 1.00,
  peso_velocidade numeric(5, 2) not null default 1.00,
  peso_frenagens numeric(5, 2) not null default 1.00,
  peso_aceleracoes numeric(5, 2) not null default 1.00,
  peso_banguela numeric(5, 2) not null default 1.00,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ============================== PERFIS / USUÁRIOS ==============================
-- Vincula o usuário autenticado do Supabase à empresa e ao tipo de acesso.
create table public.usuario_app (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nome text not null,
  acesso public.perfil_acesso not null default 'cliente',
  perfil public.perfil_usuario_app not null default 'gestor',
  empresa_id uuid references public.empresa (id),
  telefone text,
  motorista_id uuid,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table public.auditoria (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  usuario_id uuid,
  usuario_nome text not null,
  tabela text not null,
  registro_id text not null,
  campo text not null,
  valor_antes text,
  valor_depois text,
  criado_em timestamptz not null default now()
);

-- ============================== CADASTROS ==============================
create table public.caminhao (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  placa text not null,
  apelido text not null,
  tipo public.tipo_veiculo not null default 'cavalo',
  montadora text not null,
  modelo text not null,
  ano integer not null,
  motor text,
  capacidade_tanques_litros numeric(10, 1),
  linha_base_carregado_kml numeric(5, 2),
  linha_base_vazio_kml numeric(5, 2),
  motorista_principal_id uuid,
  identificacao text,
  media_referencia_kml numeric(5, 2),
  tolerancia_percentual numeric(5, 1) default 5.0,
  limite_tempo_carga_horas numeric(4, 1) default 3.0,
  limite_tempo_descarga_horas numeric(4, 1) default 4.0,
  status public.status_veiculo not null default 'ativo',
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (empresa_id, placa)
);

create table public.motorista (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  codigo text not null,
  apelido text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (empresa_id, codigo)
);

-- Restrita: nome/CPF/telefone, só gestor do cliente e equipe VetorFrota.
create table public.motorista_contato (
  motorista_id uuid primary key references public.motorista (id) on delete cascade,
  empresa_id uuid not null references public.empresa (id),
  nome text not null,
  cpf text,
  telefone text
);

create table public.diaria_tabela (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  nome text not null,
  valor numeric(10, 2) not null,
  ativo boolean not null default true
);

create table public.categoria_despesa (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  nome text not null,
  ativo boolean not null default true
);

create table public.tipo_adiantamento (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  nome text not null,
  ativo boolean not null default true
);

create table public.motivo_mov_pneu (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  nome text not null,
  ativo boolean not null default true
);

create table public.posto_combustivel (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  nome text not null,
  cidade_uf text,
  conveniado boolean not null default false,
  ativo boolean not null default true
);

create table public.pneu (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  numero_fogo text not null,
  veiculo_id uuid references public.caminhao (id),
  veiculo_placa text,
  posicao_atual text,
  marca text,
  modelo text,
  km_atual integer,
  data_ultima_movimentacao date,
  status public.status_pneu not null default 'estoque',
  situacao public.situacao_lancamento not null default 'conferido',
  criado_em timestamptz not null default now(),
  unique (empresa_id, numero_fogo)
);

create table public.item_checklist_config (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  tipo_veiculo public.tipo_veiculo not null default 'cavalo',
  nome text not null,
  foto_obrigatoria boolean not null default false,
  ordem integer not null default 0,
  ativo boolean not null default true
);

-- ============================== VIAGENS (Agente do Motorista) ==============================
create table public.periodo_viagens (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  prestacao_numero integer,
  motorista_id uuid references public.motorista (id),
  motorista_nome text,
  cavalo_placa text not null,
  reboque01_placa text,
  reboque02_placa text,
  data_hora_inicial timestamptz not null default now(),
  data_hora_final timestamptz,
  km_saida integer not null,
  km_chegada integer,
  tanque_cheio_saida boolean not null default true,
  tanque_cheio_chegada boolean,
  observacoes_cavalo text,
  observacoes_reboque01 text,
  observacoes_reboque02 text,
  saldo_anterior numeric(10, 2) not null default 0,
  status public.status_periodo not null default 'aberto',
  checklist_entrada_id uuid,
  checklist_saida_id uuid,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.viagem_carga (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid not null references public.periodo_viagens (id),
  data date not null,
  numero_nf text,
  empresa_remetente text,
  empresa_destinataria text,
  produto text,
  quantidade numeric(12, 2),
  unidade text default 'L',
  valor_unitario numeric(10, 2),
  valor_total_produto numeric(14, 2),
  chegada_base_carregar timestamptz,
  saida_base_carregado timestamptz,
  chegada_destino_descarregar timestamptz,
  termino_descarregamento timestamptz,
  situacao public.situacao_lancamento not null default 'a_conferir',
  origem public.fonte_custo not null default 'digitado_pelo_motorista',
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz
);

create table public.abastecimento_diesel (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  cavalo_placa text,
  data date not null,
  posto_nome text,
  posto_id uuid references public.posto_combustivel (id),
  km integer,
  litros numeric(10, 2) not null,
  valor_total numeric(12, 2) not null,
  preco_litro numeric(10, 3),
  tanque_cheio boolean not null default false,
  pago_por text not null default 'empresa' check (pago_por in ('empresa', 'motorista')),
  cnpj_emitente text,
  chave_acesso_nfe text,
  data_emissao date,
  foto_comprovante text,
  situacao public.situacao_lancamento not null default 'a_conferir',
  origem public.fonte_custo not null default 'digitado_pelo_motorista',
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz
);

create table public.abastecimento_arla (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  cavalo_placa text,
  data date not null,
  posto_nome text,
  km integer,
  litros numeric(10, 2) not null,
  valor_total numeric(12, 2) not null,
  preco_litro numeric(10, 3),
  pago_por text not null default 'empresa' check (pago_por in ('empresa', 'motorista')),
  cnpj_emitente text,
  chave_acesso_nfe text,
  data_emissao date,
  foto_comprovante text,
  situacao public.situacao_lancamento not null default 'a_conferir',
  origem public.fonte_custo not null default 'digitado_pelo_motorista',
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz
);

create table public.despesa_viagem (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  cavalo_placa text,
  motorista_id uuid references public.motorista (id),
  data date not null,
  categoria text,
  descricao text,
  valor numeric(12, 2) not null,
  cnpj_emitente text,
  chave_acesso_nfe text,
  data_emissao date,
  foto_comprovante text,
  situacao public.situacao_lancamento not null default 'a_conferir',
  origem public.fonte_custo not null default 'digitado_pelo_motorista',
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz
);

create table public.adiantamento (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  data date not null,
  tipo text,
  valor numeric(12, 2) not null,
  situacao public.situacao_lancamento not null default 'a_conferir',
  origem public.fonte_custo not null default 'lancado_pelo_gestor',
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz
);

create table public.diaria_dia (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid not null references public.periodo_viagens (id),
  data date not null,
  tipo text not null default 'diaria' check (tipo in ('diaria', 'folga', 'aguardando')),
  tabela_diaria_nome text,
  valor numeric(10, 2) not null default 0,
  observacao text
);

create table public.checklist_registro (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  tipo public.tipo_checklist not null,
  veiculo_placa text not null,
  data_hora timestamptz not null default now(),
  motorista_id uuid references public.motorista (id),
  motorista_nome text,
  itens jsonb not null default '[]'::jsonb,
  divergencias_detectadas jsonb,
  criado_em timestamptz not null default now()
);

create table public.movimentacao_pneu (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  data date not null,
  numero_fogo text not null,
  pneu_cadastrado boolean not null default false,
  motivo public.tipo_mov_pneu not null default 'outro',
  posicao_anterior text,
  placa_anterior text,
  posicao_atual text,
  placa_atual text,
  km_no_momento integer,
  foto_pneu_sai text,
  foto_pneu_entra text,
  observacao text,
  situacao public.situacao_lancamento not null default 'a_conferir',
  origem public.fonte_custo not null default 'digitado_pelo_motorista',
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz
);

create table public.mensagem_whatsapp (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  periodo_id uuid references public.periodo_viagens (id),
  de text not null check (de in ('motorista', 'agente')),
  tipo text not null default 'texto',
  conteudo text not null,
  opcoes_botoes jsonb,
  foto_url text,
  data_hora timestamptz not null default now()
);

-- ============================== LIVRO DE CUSTOS ==============================
create table public.livro_custo (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  data date not null,
  caminhao_id uuid references public.caminhao (id),
  motorista_id uuid references public.motorista (id),
  categoria public.categoria_custo not null,
  descricao text,
  valor numeric(12, 2) not null,
  litros numeric(10, 2),
  km integer,
  origem public.origem_custo not null default 'viagem',
  fonte public.fonte_custo not null default 'lancado_pelo_gestor',
  situacao public.situacao_custo not null default 'a_conferir',
  cnpj_emitente text,
  chave_nota text,
  link_comprovante text,
  lancamento_origem_tipo text,
  lancamento_origem_id text,
  criado_por text,
  criado_em timestamptz not null default now(),
  conferido_por text,
  conferido_em timestamptz,
  cancelado_motivo text
);

create index idx_livro_custo_empresa_data on public.livro_custo (empresa_id, data);
create index idx_livro_custo_caminhao on public.livro_custo (caminhao_id, data);

-- ============================== TELEMETRIA ==============================
create table public.telemetria_importacao (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  nome_arquivo text not null,
  data_referencia date,
  importado_por text,
  linhas_lidas integer not null default 0,
  linhas_erro integer not null default 0,
  mapeamento jsonb,
  erros jsonb,
  criado_em timestamptz not null default now()
);

create table public.telemetria_diaria (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  caminhao_id uuid not null references public.caminhao (id),
  data date not null,
  km integer,
  litros numeric(10, 2),
  kml numeric(6, 2),
  marcha_lenta_min numeric(8, 1),
  excesso_rpm_min numeric(8, 1),
  excesso_velocidade_qtd integer,
  frenagens_bruscas_qtd integer,
  aceleracoes_bruscas_qtd integer,
  banguela_qtd integer,
  tempo_parado_ligado_min numeric(8, 1),
  motorista_id uuid references public.motorista (id),
  importacao_id uuid references public.telemetria_importacao (id),
  criado_em timestamptz not null default now(),
  unique (empresa_id, caminhao_id, data)
);

create table public.evento_telemetria (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  caminhao_id uuid references public.caminhao (id),
  motorista_id uuid references public.motorista (id),
  data_hora timestamptz not null,
  tipo text not null,
  duracao_min numeric(8, 1),
  valor numeric(10, 2),
  local text
);

-- ============================== LINHA DE BASE ==============================
create table public.linha_base (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  caminhao_id uuid not null references public.caminhao (id),
  periodo text not null,
  kml_carregado numeric(5, 2),
  kml_vazio numeric(5, 2),
  custo_km_referencia numeric(10, 3),
  criado_em timestamptz not null default now(),
  unique (empresa_id, caminhao_id, periodo)
);

-- ============================== EXCEÇÕES E DECISÕES ==============================
create table public.excecao (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  tipo public.tipo_excecao not null,
  caminhao_id uuid references public.caminhao (id),
  motorista_id uuid references public.motorista (id),
  titulo text not null,
  descricao text not null,
  impacto_mensal numeric(12, 2),
  prazo date,
  agente public.tipo_agente not null default 'telemetria',
  acao_sugerida text,
  status public.status_excecao not null default 'aberta',
  responsavel text,
  historico jsonb not null default '[]'::jsonb,
  resolucao text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.decisao_cliente (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  excecao_id uuid references public.excecao (id),
  titulo text not null,
  explicacao text,
  etiqueta text,
  opcoes jsonb not null default '[]'::jsonb,
  resposta text,
  respondido_em timestamptz,
  criado_em timestamptz not null default now()
);

-- ============================== AUDITORIA (trigger genérico) ==============================
create or replace function public.registrar_auditoria()
returns trigger as $$
begin
  if (tg_op = 'UPDATE') then
    if (new.atualizado_em is not null) then
      new.atualizado_em = now();
    end if;
    return new;
  end if;
  return new;
end;
$$ language plpgsql;

-- ============================== RLS ==============================
alter table public.empresa enable row level security;
alter table public.usuario_app enable row level security;
alter table public.auditoria enable row level security;
alter table public.caminhao enable row level security;
alter table public.motorista enable row level security;
alter table public.motorista_contato enable row level security;
alter table public.diaria_tabela enable row level security;
alter table public.categoria_despesa enable row level security;
alter table public.tipo_adiantamento enable row level security;
alter table public.motivo_mov_pneu enable row level security;
alter table public.posto_combustivel enable row level security;
alter table public.pneu enable row level security;
alter table public.item_checklist_config enable row level security;
alter table public.periodo_viagens enable row level security;
alter table public.viagem_carga enable row level security;
alter table public.abastecimento_diesel enable row level security;
alter table public.abastecimento_arla enable row level security;
alter table public.despesa_viagem enable row level security;
alter table public.adiantamento enable row level security;
alter table public.diaria_dia enable row level security;
alter table public.checklist_registro enable row level security;
alter table public.movimentacao_pneu enable row level security;
alter table public.mensagem_whatsapp enable row level security;
alter table public.livro_custo enable row level security;
alter table public.telemetria_importacao enable row level security;
alter table public.telemetria_diaria enable row level security;
alter table public.evento_telemetria enable row level security;
alter table public.linha_base enable row level security;
alter table public.excecao enable row level security;
alter table public.decisao_cliente enable row level security;

-- Função auxiliar: perfil do usuário autenticado
create or replace function public.perfil_do_usuario()
returns table (acesso public.perfil_acesso, empresa_id uuid) as $$
  select u.acesso, u.empresa_id
  from public.usuario_app u
  where u.id = auth.uid() and u.ativo
$$ language sql stable security definer set search_path = public;

-- Política padrão: usuário do cliente vê a própria empresa; equipe vê tudo
create or replace function public.pode_ver_empresa(p_empresa_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.perfil_do_usuario()
    where (acesso = 'equipe') or (acesso = 'cliente' and empresa_id = p_empresa_id)
  )
$$ language sql stable security definer set search_path = public;

do $$
declare t text;
begin
  foreach t in array array[
    'usuario_app','auditoria','caminhao','motorista','diaria_tabela',
    'categoria_despesa','tipo_adiantamento','motivo_mov_pneu','posto_combustivel',
    'pneu','item_checklist_config','periodo_viagens','viagem_carga','abastecimento_diesel',
    'abastecimento_arla','despesa_viagem','adiantamento','diaria_dia','checklist_registro',
    'movimentacao_pneu','mensagem_whatsapp','livro_custo','telemetria_importacao',
    'telemetria_diaria','evento_telemetria','linha_base','excecao','decisao_cliente'
  ]
  loop
    execute format(
      'create policy rls_vetorfrota_%1$s on public.%1$s for all using (public.pode_ver_empresa(empresa_id)) with check (public.pode_ver_empresa(empresa_id));',
      t
    );
  end loop;
end $$;

-- empresa: a coluna é o próprio id
create policy rls_vetorfrota_empresa on public.empresa
  for all using (public.pode_ver_empresa(id)) with check (public.pode_ver_empresa(id));

-- motorista_contato: só equipe VetorFrota ou gestor do cliente
create policy rls_motorista_contato on public.motorista_contato
  for all using (
    exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and p.empresa_id = motorista_contato.empresa_id
             and p.empresa_id is not null
             and exists (
               select 1 from public.usuario_app u2
               where u2.id = auth.uid() and u2.perfil in ('gestor')
             ))
    )
  )
  with check (
    exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and p.empresa_id = motorista_contato.empresa_id)
    )
  );

-- usuario_app: usuário vê o próprio registro; equipe vê todos; gestor vê os da empresa
create policy rls_usuario_app_select on public.usuario_app
  for select using (
    id = auth.uid()
    or exists (select 1 from public.perfil_do_usuario() where acesso = 'equipe')
    or exists (
      select 1 from public.usuario_app u
      where u.id = auth.uid() and u.acesso = 'cliente'
        and u.empresa_id = usuario_app.empresa_id
    )
  );
create policy rls_usuario_app_insert on public.usuario_app
  for insert with check (
    exists (select 1 from public.perfil_do_usuario() where acesso = 'equipe')
  );
create policy rls_usuario_app_update on public.usuario_app
  for update using (
    id = auth.uid()
    or exists (select 1 from public.perfil_do_usuario() where acesso = 'equipe')
  )
  with check (
    id = auth.uid()
    or exists (select 1 from public.perfil_do_usuario() where acesso = 'equipe')
  );

-- Sem inserção anônima em nada: políticas FOR ALL acima já exigem autenticação
-- (pode_ver_empresa devolve false sem auth.uid()).

-- ============================== SEEDS ==============================
-- Empresa Transalcool (dados reais do piloto)
insert into public.empresa (id, nome, cnpj, cidade_uf, modo, preco_diesel_referencia)
values ('11111111-1111-1111-1111-111111111111',
        'Transalcool Transportes de Líquidos a Granel Ltda',
        '10.981.442/0001-71', 'Olinda/PE', 'sem_telemetria', 5.95);

-- Empresa DEMONSTRAÇÃO (42 caminhões; telas parecidas com as referências)
insert into public.empresa (id, nome, cnpj, cidade_uf, modo, preco_diesel_referencia)
values ('22222222-2222-2222-2222-222222222222',
        'DEMONSTRAÇÃO (Transportes Exemplo)',
        '00.000.000/0001-00', 'Recife/PE', 'com_telemetria', 6.00);

-- Usuário seed da equipe VetorFrota (id será ligado ao primeiro auth.users criado
-- pela tela de cadastro; enquanto não existir, fica sem vínculo e sem acesso via RLS).
-- OBS: criado pela tela de cadastro do app quando o primeiro usuário se registra.

-- Diárias Transalcool: R$ 70 / R$ 80 / R$ 170 / R$ 180
insert into public.diaria_tabela (empresa_id, nome, valor) values
  ('11111111-1111-1111-1111-111111111111', 'Nordeste Padrão', 70.00),
  ('11111111-1111-1111-1111-111111111111', 'Nordeste Especial', 80.00),
  ('11111111-1111-1111-1111-111111111111', 'Sudeste / Centro-Oeste', 170.00),
  ('11111111-1111-1111-1111-111111111111', 'Sul / Longa Distância', 180.00);

-- Motoristas de demonstração M01..M42 com contatos restritos
do $$
declare i int;
declare mid uuid;
begin
  for i in 1..42 loop
    insert into public.motorista (empresa_id, codigo, apelido)
    values ('22222222-2222-2222-2222-222222222222',
            'M' || lpad(i::text, 2, '0'),
            'Motorista ' || lpad(i::text, 2, '0'))
    returning id into mid;
    insert into public.motorista_contato (motorista_id, empresa_id, nome, cpf, telefone)
    values (mid, '22222222-2222-2222-2222-222222222222',
            'Motorista ' || lpad(i::text, 2, '0') || ' (nome fictício)',
            lpad(i::text, 3, '0') || '.111.222-' || lpad(i::text, 2, '0'),
            '(81) 9' || lpad(((i * 1234567) % 100000000)::text, 8, '0'));
  end loop;
end $$;

-- Caminhões de demonstração: 42 (Caminhão 01..42), com linha de base
do $$
declare i int;
declare cid uuid;
declare mid uuid;
declare mont text; declare modl text; declare ano int; declare tanque numeric;
declare base numeric;
begin
  for i in 1..42 loop
    mont := (array['Volvo','Scania','DAF','Mercedes-Benz','MAN','Iveco'])[1 + (i % 6)];
    modl := (array['FH 540','R 450','XF 480','Actros 2651','TGX 29.520','Tector 240E'])[1 + (i % 6)];
    ano := 2016 + (i % 9);
    tanque := 600 + (i % 4) * 100;
    base := round((1.55 + (i % 12) * 0.05)::numeric, 2);
    select id into mid from public.motorista
      where empresa_id = '22222222-2222-2222-2222-222222222222'
        and codigo = 'M' || lpad(i::text, 2, '0');
    insert into public.caminhao (empresa_id, placa, apelido, tipo, montadora, modelo, ano,
                                 motor, capacidade_tanques_litros, linha_base_carregado_kml,
                                 motorista_principal_id, status,
                                 identificacao, media_referencia_kml, tolerancia_percentual)
    values ('22222222-2222-2222-2222-222222222222',
            'DEF' || lpad(i::text, 2, '0') || 'A' || chr(65 + (i % 26)),
            'Caminhão ' || lpad(i::text, 2, '0'),
            'cavalo', mont, modl, ano, '6 cilindros Euro 5', tanque, base, mid,
            case when i % 14 = 0 then 'parado'::public.status_veiculo else 'ativo'::public.status_veiculo end,
            'Caminhão ' || lpad(i::text, 2, '0'),
            base, 5.0)
    returning id into cid;

    -- linha_base do caminhão (nov/2027)
    insert into public.linha_base (empresa_id, caminhao_id, periodo, kml_carregado, custo_km_referencia)
    values ('22222222-2222-2222-2222-222222222222', cid, '2027-11', base, 4.30);
  end loop;
end $$;

-- Categorias, tipos de adiantamento, motivos de pneu e itens de checklist (demonstração)
insert into public.categoria_despesa (empresa_id, nome)
select '22222222-2222-2222-2222-222222222222', unnest(array[
  'Pedágio','Alimentação','Borracharia','Manutenção','Estacionamento',
  'Combustível pago pelo motorista','Outros']);

insert into public.tipo_adiantamento (empresa_id, nome)
select '22222222-2222-2222-2222-222222222222', unnest(array['Dinheiro','PIX','Saldo do período anterior']);

insert into public.motivo_mov_pneu (empresa_id, nome)
select '22222222-2222-2222-2222-222222222222', unnest(array['Furo','Rodízio','Estouro','Desgaste','Outro']);

insert into public.item_checklist_config (empresa_id, tipo_veiculo, nome, foto_obrigatoria, ordem)
select '22222222-2222-2222-2222-222222222222',
       (case when o <= 7 then 'cavalo' else 'reboque' end)::public.tipo_veiculo,
       n, f, o
from (values
  ('Estepe do Cavalo (pressão e borracha)', true, 1),
  ('Macaco hidráulico e chave de roda', true, 2),
  ('Triângulo de sinalização (2 unidades)', false, 3),
  ('Extintor de incêndio ABC (lacre e carga)', true, 4),
  ('Documentos do veículo (CRLV e ANTT)', false, 5),
  ('Tacógrafo e disco reserva', false, 6),
  ('Lonas e cordas de amarração', false, 7),
  ('Válvulas de descarga e lacres do tanque', true, 8),
  ('Mangote de descarga de etanol', true, 9),
  ('Aterramento e cabo estático', false, 10)
) as t(n, f, o);

-- Mesmos cadastros básicos para a Transalcool (motoristas M01–M03 reais)
do $$
declare i int; declare mid uuid;
declare nomes text[] := array['Severino Ramos dos Santos','José Valdemir de Lima','Antônio Marcos Ferreira'];
declare apelidos text[] := array['Biu','Val','Tonho'];
declare tels text[] := array['(81) 99123-4567','(81) 99876-5432','(81) 98765-4321'];
begin
  for i in 1..3 loop
    insert into public.motorista (empresa_id, codigo, apelido)
    values ('11111111-1111-1111-1111-111111111111', 'M0' || i::text, apelidos[i])
    returning id into mid;
    insert into public.motorista_contato (motorista_id, empresa_id, nome, telefone)
    values (mid, '11111111-1111-1111-1111-111111111111', nomes[i], tels[i]);
  end loop;
end $$;

insert into public.categoria_despesa (empresa_id, nome)
select '11111111-1111-1111-1111-111111111111', unnest(array[
  'Pedágio','Alimentação','Borracharia','Manutenção','Estacionamento',
  'Combustível pago pelo motorista','Outros']);

insert into public.tipo_adiantamento (empresa_id, nome)
select '11111111-1111-1111-1111-111111111111', unnest(array['Dinheiro','PIX','Saldo do período anterior']);

insert into public.motivo_mov_pneu (empresa_id, nome)
select '11111111-1111-1111-1111-111111111111', unnest(array['Furo','Rodízio','Estouro','Desgaste','Outro']);

insert into public.item_checklist_config (empresa_id, tipo_veiculo, nome, foto_obrigatoria, ordem)
select '11111111-1111-1111-1111-111111111111',
       (case when o <= 7 then 'cavalo' else 'reboque' end)::public.tipo_veiculo,
       n, f, o
from (values
  ('Estepe do Cavalo (pressão e borracha)', true, 1),
  ('Macaco hidráulico e chave de roda', true, 2),
  ('Triângulo de sinalização (2 unidades)', false, 3),
  ('Extintor de incêndio ABC (lacre e carga)', true, 4),
  ('Documentos do veículo (CRLV e ANTT)', false, 5),
  ('Tacógrafo e disco reserva', false, 6),
  ('Lonas e cordas de amarração', false, 7),
  ('Válvulas de descarga e lacres do tanque', true, 8),
  ('Mangote de descarga de etanol', true, 9),
  ('Aterramento e cabo estático', false, 10)
) as t(n, f, o);

insert into public.posto_combustivel (empresa_id, nome, cidade_uf, conveniado)
select '11111111-1111-1111-1111-111111111111', n, c, v
from (values
  ('Posto Cruzeiro da Mata (BR-101 Escada/PE)', 'Escada/PE', true),
  ('Auto Posto Alvorada do Sertão', 'Salgueiro/PE', true),
  ('Posto Graal Petróleo', 'Vitória da Conquista/BA', false)
) as t(n, c, v);

-- Livro de custos DEMONSTRAÇÃO (nov/2027) — números que provam os exemplos:
-- Caminhão 07: R$ 41.200 em 10.000 km => R$ 4,12/km; consumo real 4.800 L a R$ 6,00.
do $$
declare cid7 uuid; cid19 uuid; cid2 uuid; cid9 uuid;
declare empl uuid := '22222222-2222-2222-2222-222222222222';
begin
  select id into cid7 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 07';
  select id into cid19 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 19';
  select id into cid2 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 02';
  select id into cid9 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 09';

  insert into public.livro_custo (empresa_id, data, caminhao_id, categoria, descricao, valor, litros, km, origem, fonte, situacao) values
    (empl, '2027-11-05', cid7, 'diesel', 'Diesel S10 — Caminhão 07', 26400.00, 4400.00, 10000, 'viagem', 'lido_de_foto_pela_ia', 'conferido'),
    (empl, '2027-11-12', cid7, 'diesel', 'Diesel S10 — Caminhão 07 (2ª semana)', 1440.00, 400.00, null, 'viagem', 'lido_de_foto_pela_ia', 'conferido'),
    (empl, '2027-11-03', cid7, 'manutencao', 'Revisão de freios e bicos injetores', 1850.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-08', cid7, 'pneus', '2 pneus tração recapados', 1280.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-14', cid7, 'despesa_de_viagem', 'Pedágios BR-116 (mês)', 1140.00, null, null, 'viagem', 'digitado_pelo_motorista', 'conferido'),
    (empl, '2027-11-18', cid7, 'documentos_e_taxas', 'Seguro e documentação proporcional', 890.00, null, null, 'administrativo', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-20', cid7, 'manutencao', 'Peças e lubrificantes', 7200.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-25', cid7, 'outros', 'Lavagem e produtos de limpeza', 220.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-06', cid19, 'diesel', 'Diesel S10 — Caminhão 19', 19800.00, 3300.00, 9200, 'viagem', 'lido_de_foto_pela_ia', 'conferido'),
    (empl, '2027-11-10', cid19, 'manutencao', 'Reparo suspensão pneumática', 1240.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-16', cid19, 'despesa_de_viagem', 'Diárias e alimentação', 1420.00, null, null, 'viagem', 'digitado_pelo_motorista', 'conferido'),
    (empl, '2027-11-04', cid2, 'diesel', 'Diesel S10 — Caminhão 02', 17600.00, 2950.00, 8400, 'viagem', 'lido_de_foto_pela_ia', 'conferido'),
    (empl, '2027-11-09', cid2, 'pneus', '1 pneu novo eixo tração', 1850.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-21', cid2, 'manutencao', 'Regulagem de válvulas', 640.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-07', cid9, 'diesel', 'Diesel S10 — Caminhão 09', 15200.00, 2600.00, 7800, 'viagem', 'lido_de_foto_pela_ia', 'conferido'),
    (empl, '2027-11-17', cid9, 'manutencao', 'Troca de pastilhas e discos', 980.00, null, null, 'patio', 'lancado_pelo_gestor', 'conferido'),
    (empl, '2027-11-23', cid9, 'arla', 'ARLA 32 — reabastecimentos do mês', 240.00, 80.00, null, 'viagem', 'lido_de_foto_pela_ia', 'conferido');
end $$;

-- Telemetria diária DEMONSTRAÇÃO (nov/2027) para os 42 caminhões + dados do exemplo 5.2
do $$
declare i int; d int; cid uuid; empl uuid := '22222222-2222-2222-2222-222222222222';
declare km_base int; litros numeric; kml numeric; ml numeric;
begin
  for i in 1..42 loop
    select id into cid from public.caminhao where empresa_id = empl and apelido = 'Caminhão ' || lpad(i::text, 2, '0');
    for d in 1..18 loop
      -- Caminhão 07: 10.000 km no mês com 4.800 L de diesel (prova do exemplo 5.2)
      if i = 7 then
        km_base := round(10000 / 18.0)::int;
        litros := round((4800 / 18.0)::numeric, 2);
        kml := round((km_base / litros)::numeric, 2);
        ml := 52; -- marcha lenta alta do M07
      else
        km_base := 380 + (i * 37 + d * 13) % 260;
        litros := round((km_base / (1.8 + (i % 10) * 0.08))::numeric, 2);
        kml := round((km_base / litros)::numeric, 2);
        ml := 12 + (i * 7 + d * 3) % 22;
      end if;
      insert into public.telemetria_diaria (empresa_id, caminhao_id, data, km, litros, kml,
        marcha_lenta_min, excesso_rpm_min, excesso_velocidade_qtd, frenagens_bruscas_qtd,
        aceleracoes_bruscas_qtd, banguela_qtd, tempo_parado_ligado_min)
      values (empl, cid, date '2027-11-01' + (d - 1), km_base, litros, kml, ml,
              4 + (i + d) % 15, (i + d) % 4, (i + d) % 3, (i * d) % 3, (i + d) % 2,
              30 + (i * 11 + d * 5) % 60)
      on conflict (empresa_id, caminhao_id, data) do nothing;
    end loop;
  end loop;
end $$;

-- Exceções DEMONSTRAÇÃO (nos moldes da imagem da Fila)
do $$
declare empl uuid := '22222222-2222-2222-2222-222222222222';
declare cid7 uuid; cid19 uuid; cid2 uuid; m12 uuid; m31 uuid;
begin
  select id into cid7 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 07';
  select id into cid19 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 19';
  select id into cid2 from public.caminhao where empresa_id = empl and apelido = 'Caminhão 02';
  select id into m12 from public.motorista where empresa_id = empl and codigo = 'M12';

  insert into public.excecao (empresa_id, tipo, caminhao_id, motorista_id, titulo, descricao,
    impacto_mensal, agente, acao_sugerida, status, prazo) values
    (empl, 'abastecimento', cid7, null,
     'Cupom de 500 L, mas o tanque subiu só 412 L (88 L de diferença). Caminhão 11, M04.',
     'Diferença de 88 litros entre o cupom e o aumento medido no tanque. Possível divergência de abastecimento.',
     4200.00, 'telemetria', 'Pedir explicação e foto da bomba ao motorista.', 'aberta', null),
    (empl, 'consumo', cid7, m12,
     'Caminhão 07 com consumo 14% acima da base há 3 semanas, mesmo com manutenção em dia.',
     'Base 1,84 km/l; média real 1,58 km/l. Causa provável: bicos injetores. Revisão orçada em R$ 1.850. Prejuízo atual: cerca de R$ 3.100 por mês.',
     3100.00, 'telemetria', 'Levar ao dono a recomendação de revisar os bicos.', 'aguardando_o_cliente', null),
    (empl, 'marcha_lenta', cid2, m12,
     'M12 com marcha lenta de 52 min por dia pela 3ª semana, após 3 áudios do coach.',
     'Média de 52 minutos de marcha lenta por dia na semana, acima do limite de 30 min.',
     2600.00, 'telemetria', 'Encaminhar ao treinador humano.', 'com_a_equipe', null),
    (empl, 'telemetria_sem_dados', cid19, null,
     'Caminhão 19 sem dados de telemetria há 2 dias.',
     'O rastreador pode estar desconfigurado ou desligado. Sem dados de 16/11 e 17/11.',
     900.00, 'telemetria', 'Acionar a transportadora do rastreador.', 'aberta', null),
    (empl, 'manutencao', cid7, null,
     'Ordem de serviço de embreagem de R$ 7.800 sem orçamento comparativo.',
     'Reparo acima do limite de alçada sem segundo orçamento.',
     1900.00, 'patio', 'Pedir um segundo orçamento.', 'aberta', null),
    (empl, 'prestacao_de_contas', cid2, null,
     'Despesa de refeição sem cupom.',
     'Lançamento do motorista sem foto do comprovante, no valor de R$ 180.',
     180.00, 'motorista', 'Pedir o comprovante ao motorista.', 'aberta', null),
    (empl, 'documento', cid2, null,
     'CRLV do Caminhão 03 vence em 9 dias.',
     'Guia de licenciamento pronta para o financeiro pagar.',
     null, 'administrativo', 'Enviar a guia ao financeiro do cliente.', 'aberta', date '2027-11-27');
end $$;

-- Decisões do cliente DEMONSTRAÇÃO (alimentam "Precisa da sua decisão")
insert into public.decisao_cliente (empresa_id, excecao_id, titulo, explicacao, etiqueta, opcoes, resposta)
select '22222222-2222-2222-2222-222222222222', e.id, e.titulo, e.descricao,
       case e.tipo
         when 'consumo' then 'Consumo'
         when 'abastecimento' then 'Consumo'
         when 'marcha_lenta' then 'Motorista'
         when 'documento' then 'Documento'
         else 'Pagamento' end,
       '["Autorizar revisão","Pedir outro orçamento","Descartar com motivo"]'::jsonb, null
from public.excecao e
where e.empresa_id = '22222222-2222-2222-2222-222222222222'
  and e.tipo in ('consumo', 'documento', 'abastecimento');
