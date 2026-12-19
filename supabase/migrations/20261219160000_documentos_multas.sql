-- Fase B, parte 1 — Documentos e multas.
-- documento: vínculo a caminhão OU motorista, tipo, número, vencimento, arquivo (path no Storage), status.
-- multa: caminhão, data/hora, local, infração, valor, prazo de indicação do condutor, motorista (opcional), status.
-- Ambas com empresa_id e RLS via pode_ver_empresa() + GRANTs explícitos (o schema Fase A nasceu sem GRANTs
-- para authenticated — ver 20261219121500; TODA tabela nova precisa dos mesmos GRANTs, senão o app lê vazio sem erro).

-- ============================== ENUMS ==============================
create type public.tipo_documento as enum (
  'crlv', 'licenciamento', 'ipva', 'seguro', 'rntrc_antt', 'aet',
  'inspecao_tanque', 'ficha_emergencia', 'tacografo', 'mopp', 'cnh'
);

create type public.status_documento as enum ('vigente', 'vencendo', 'vencido', 'renovado');

create type public.status_multa as enum (
  'aguardando_indicacao', 'indicada', 'paga', 'recorrida', 'arquivada'
);

-- ============================== TABELAS ==============================
create table public.documento (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  caminhao_id uuid references public.caminhao (id),
  motorista_id uuid references public.motorista (id),
  tipo public.tipo_documento not null,
  numero text,
  vencimento date,
  arquivo text,                    -- path no bucket privado 'documentos-frota'
  status public.status_documento not null default 'vigente',
  observacao text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint documento_destino_check check (caminhao_id is not null or motorista_id is not null)
);

create table public.multa (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa (id),
  caminhao_id uuid references public.caminhao (id),
  motorista_id uuid references public.motorista (id),  -- opcional: preenchido na indicação
  data_hora timestamptz not null,
  local text,
  infracao text not null,
  valor numeric(12, 2),
  prazo_indicacao date,            -- prazo de indicação do condutor
  arquivo text,                    -- path no bucket privado 'documentos-frota'
  status public.status_multa not null default 'aguardando_indicacao',
  observacao text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ============================== RLS + GRANTs ==============================
alter table public.documento enable row level security;
alter table public.multa enable row level security;

create policy rls_vetorfrota_documento on public.documento
  for all using (public.pode_ver_empresa(empresa_id))
  with check (public.pode_ver_empresa(empresa_id));

create policy rls_vetorfrota_multa on public.multa
  for all using (public.pode_ver_empresa(empresa_id))
  with check (public.pode_ver_empresa(empresa_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.documento, public.multa TO authenticated;
GRANT SELECT ON public.documento, public.multa TO anon;

-- ============================== STORAGE (bucket privado) ==============================
insert into storage.buckets (id, name, public)
values ('documentos-frota', 'documentos-frota', false)
on conflict (id) do nothing;

-- Primeira pasta do path é o empresa_id: cliente só mexe na pasta da própria empresa; equipe vê tudo.
create policy storage_documentos_frota_leitura on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documentos-frota'
    and exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and (storage.foldername(name))[1] = p.empresa_id::text)
    )
  );

create policy storage_documentos_frota_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documentos-frota'
    and exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and (storage.foldername(name))[1] = p.empresa_id::text)
    )
  );

create policy storage_documentos_frota_atualizacao on storage.objects
  for update to authenticated
  using (
    bucket_id = 'documentos-frota'
    and exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and (storage.foldername(name))[1] = p.empresa_id::text)
    )
  );

create policy storage_documentos_frota_remocao on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'documentos-frota'
    and exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and (storage.foldername(name))[1] = p.empresa_id::text)
    )
  );

-- ============================== MOTOR DE EXCEÇÕES (novas regras) ==============================
-- Mesmo padrão da migração 20261218221000: funções que INSEREM em excecao e devolvem as linhas,
-- orquestradas por avaliar_excecoes(), sem gatilho automático. Faixas 30/15/7 dias (documento)
-- e 10 dias (multa), mesmos padrões dos demais limites — editáveis no futuro via empresa.
-- Nada dispara hoje: as funções só rodam quando chamadas (edge/console).

create or replace function public.motor_excecoes_documentos()
returns setof public.excecao as $$
declare
  doc_rec record;
  faixa text;
  dono text;
begin
  for doc_rec in
    select d.id, d.empresa_id, d.tipo, d.numero, d.vencimento, d.caminhao_id, d.motorista_id,
           c.apelido as cam_apelido, c.placa as cam_placa, m.codigo as mot_codigo
    from public.documento d
    left join public.caminhao c on c.id = d.caminhao_id
    left join public.motorista m on m.id = d.motorista_id
    where d.vencimento is not null
      and d.vencimento < current_date + 31   -- janela de 30 dias (faixa mais larga)
      and not exists (
        -- não duplica: já existe exceção aberta deste documento com este vencimento
        select 1 from public.excecao e
        where e.tipo = 'documento'
          and e.prazo = d.vencimento
          and e.empresa_id = d.empresa_id
          and e.caminhao_id is not distinct from d.caminhao_id
          and e.status in ('aberta', 'com_a_equipe', 'aguardando_o_cliente')
      )
  loop
    dono := coalesce(doc_rec.cam_apelido, doc_rec.cam_placa, doc_rec.mot_codigo, 'documento');

    if doc_rec.vencimento < current_date then
      faixa := 'VENCIDO';
    elsif doc_rec.vencimento < current_date + 8 then
      faixa := 'vence em até 7 dias';
    elsif doc_rec.vencimento < current_date + 16 then
      faixa := 'vence em até 15 dias';
    else
      faixa := 'vence em até 30 dias';
    end if;

    return query
    insert into public.excecao (empresa_id, tipo, caminhao_id, motorista_id, titulo, descricao,
                                prazo, agente, acao_sugerida, status)
    values (doc_rec.empresa_id, 'documento', doc_rec.caminhao_id, doc_rec.motorista_id,
            case when doc_rec.vencimento < current_date
                 then doc_rec.tipo::text || ' de ' || dono || ' VENCIDO em '
                      || to_char(doc_rec.vencimento, 'DD/MM')
                 else doc_rec.tipo::text || ' de ' || dono || ' vence em '
                      || to_char(doc_rec.vencimento, 'DD/MM') end,
            'Documento ' || coalesce(doc_rec.numero, 'sem número') || ' (' || doc_rec.tipo::text
              || ') ' || faixa || '. Renovar antes do vencimento para não impedir a viagem.',
            doc_rec.vencimento, 'administrativo',
            'Renovar o documento e anexar o novo arquivo na tela Documentos e multas.', 'aberta')
    returning *;
  end loop;
end $$ language plpgsql security definer set search_path = public;

create or replace function public.motor_excecoes_multas()
returns setof public.excecao as $$
declare
  mu_rec record;
  dono text;
begin
  for mu_rec in
    select mu.id, mu.empresa_id, mu.infracao, mu.valor, mu.prazo_indicacao, mu.caminhao_id,
           mu.motorista_id, c.apelido as cam_apelido, c.placa as cam_placa
    from public.multa mu
    left join public.caminhao c on c.id = mu.caminhao_id
    where mu.status = 'aguardando_indicacao'
      and mu.prazo_indicacao is not null
      and mu.prazo_indicacao < current_date + 10   -- menos de 10 dias para indicar o condutor
      and not exists (
        select 1 from public.excecao e
        where e.tipo = 'multa'
          and e.prazo = mu.prazo_indicacao
          and e.empresa_id = mu.empresa_id
          and e.caminhao_id is not distinct from mu.caminhao_id
          and e.status in ('aberta', 'com_a_equipe', 'aguardando_o_cliente')
      )
  loop
    dono := coalesce(mu_rec.cam_apelido, mu_rec.cam_placa, 'multa');

    return query
    insert into public.excecao (empresa_id, tipo, caminhao_id, motorista_id, titulo, descricao,
                                impacto_mensal, prazo, agente, acao_sugerida, status)
    values (mu_rec.empresa_id, 'multa', mu_rec.caminhao_id, mu_rec.motorista_id,
            'Multa de ' || dono || ': indicação do condutor até '
              || to_char(mu_rec.prazo_indicacao, 'DD/MM'),
            'Prazo de indicação do condutor menor que 10 dias. Infração: '
              || mu_rec.infracao || '.',
            mu_rec.valor, mu_rec.prazo_indicacao, 'administrativo',
            'Indicar o condutor responsável antes do prazo ou recorrer.', 'aberta')
    returning *;
  end loop;
end $$ language plpgsql security definer set search_path = public;

-- Orquestrador atualizado: as 4 regras antigas + documento + multa.
create or replace function public.avaliar_excecoes()
returns integer as $$
declare total int := 0;
begin
  total := total + coalesce((select count(*) from public.motor_excecoes_consumo()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_abastecimento()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_marcha_lenta()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_telemetria_sem_dados()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_documentos()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_multas()), 0);
  return total;
end $$ language plpgsql security definer set search_path = public;

comment on function public.motor_excecoes_documentos() is
  'Regra Fase B: documento vencendo em 30/15/7 dias (ou vencido) vira exceção tipo documento.';
comment on function public.motor_excecoes_multas() is
  'Regra Fase B: multa com prazo de indicação do condutor menor que 10 dias vira exceção tipo multa.';

-- ============================== DOCUMENTO DE TESTE (Transalcool) ==============================
-- Vencimento em 20 dias a partir de HOJE (now()+20d, não congelado) → deve cair na faixa
-- "vence em até 30 dias" quando o motor rodar. CRLV do cavalo HPX1E81.
insert into public.documento (empresa_id, caminhao_id, tipo, numero, vencimento, status, observacao)
select '11111111-1111-1111-1111-111111111111',
       '1c9c93bf-829c-4d5d-be1f-459aa4d3d187',
       'crlv',
       'TESTE-CRLV-HPX1E81',
       (now() + interval '20 days')::date,
       'vigente',
       'Documento de teste da Fase B — regra de exceção 30 dias'
where not exists (
  select 1 from public.documento
  where empresa_id = '11111111-1111-1111-1111-111111111111' and numero = 'TESTE-CRLV-HPX1E81'
);
