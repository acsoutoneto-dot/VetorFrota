-- 1) Alertas: rodam sozinhos todo dia às 6h (Recife) e não se repetem.
create or replace function public.vf_excecao_sem_repetir()
returns trigger language plpgsql set search_path to 'public' as $f$
begin
  -- Sem nenhum dado de telemetria até hoje = integração não ligada, não é falha do rastreador.
  if new.tipo = 'telemetria_sem_dados' and not exists (
    select 1 from telemetria_diaria t where t.caminhao_id = new.caminhao_id) then
    return null;
  end if;
  -- O mesmo cupom não volta a alertar, nem depois de resolvido.
  if new.tipo = 'abastecimento' and exists (
    select 1 from excecao e where e.empresa_id = new.empresa_id and e.tipo = new.tipo
      and e.titulo = new.titulo and e.descricao = new.descricao
      and e.criado_em > now() - interval '60 days') then
    return null;
  end if;
  -- Consumo, marcha lenta e telemetria: um alerta em aberto por caminhão.
  if new.tipo in ('consumo', 'marcha_lenta', 'telemetria_sem_dados') and exists (
    select 1 from excecao e where e.empresa_id = new.empresa_id and e.tipo = new.tipo
      and e.caminhao_id is not distinct from new.caminhao_id
      and e.motorista_id is not distinct from new.motorista_id
      and e.status in ('aberta', 'com_a_equipe', 'aguardando_o_cliente')) then
    return null;
  end if;
  return new;
end $f$;
drop trigger if exists trg_vf_excecao_sem_repetir on public.excecao;
create trigger trg_vf_excecao_sem_repetir before insert on public.excecao
  for each row execute function public.vf_excecao_sem_repetir();

update public.excecao e set status = 'descartada',
  resolucao = 'Descartado automaticamente: a telemetria ainda não está ligada ao sistema.', atualizado_em = now()
 where e.tipo = 'telemetria_sem_dados' and e.status = 'aberta'
   and not exists (select 1 from public.telemetria_diaria t where t.empresa_id = e.empresa_id);

create extension if not exists pg_cron;
select cron.schedule('vf-alertas-diarios', '0 9 * * *', 'select public.avaliar_excecoes()');

-- 2) Funções internas não ficam abertas na internet; visitante sem login não toca em tabela.
revoke execute on function public.avaliar_excecoes(), public.motor_excecoes_abastecimento(),
  public.motor_excecoes_consumo(), public.motor_excecoes_documentos(), public.motor_excecoes_marcha_lenta(),
  public.motor_excecoes_multas(), public.motor_excecoes_telemetria_sem_dados(),
  public.periodo_conjunto_disponivel(), public.rls_auto_enable(), public.registrar_auditoria(),
  public.vf_excecao_sem_repetir() from public, anon, authenticated;
revoke execute on function public.acerto_periodo(uuid), public.perfil_do_usuario(), public.pode_ver_empresa(uuid) from public, anon;
grant execute on function public.acerto_periodo(uuid), public.perfil_do_usuario(), public.pode_ver_empresa(uuid) to authenticated, service_role;
alter function public.registrar_auditoria() set search_path to 'public';
revoke all on all tables in schema public from anon;
-- Nada se apaga pelo sistema: cancela-se com motivo.
revoke delete, truncate on all tables in schema public from authenticated;

-- 3) A importação pôs a capacidade de CARGA no campo do tanque de diesel.
alter table public.caminhao add column if not exists capacidade_carga_litros numeric;
update public.caminhao set capacidade_carga_litros = capacidade_tanques_litros, capacidade_tanques_litros = null
 where tipo = 'cavalo' and capacidade_tanques_litros >= 5000;

-- 4) Cancelar movimentação de pneu pedia uma coluna que não existia.
alter table public.movimentacao_pneu add column if not exists cancelado_motivo text;

-- 5) Registro de cada leitura por IA (custo e limite diário). Só o servidor grava.
create table if not exists public.leitura_ia (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresa(id),
  usuario_id uuid,
  modelo text not null,
  documentos int not null default 0,
  tokens_entrada int not null default 0,
  tokens_saida int not null default 0,
  ok boolean not null,
  erro text,
  criado_em timestamptz not null default now()
);
create index if not exists leitura_ia_empresa_dia on public.leitura_ia (empresa_id, criado_em);
alter table public.leitura_ia enable row level security;
revoke all on public.leitura_ia from anon, authenticated;
grant select on public.leitura_ia to authenticated;
grant select, insert on public.leitura_ia to service_role;
drop policy if exists leitura_ia_ver on public.leitura_ia;
create policy leitura_ia_ver on public.leitura_ia for select to authenticated using (public.pode_ver_empresa(empresa_id));

-- 6) As funções do servidor (criar acesso, ler comprovante) precisam enxergar estas tabelas.
grant select, insert, update on public.usuario_app to service_role;
grant insert on public.auditoria to service_role;
