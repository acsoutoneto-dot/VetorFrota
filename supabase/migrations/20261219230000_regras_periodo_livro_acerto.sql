-- Regras do período de viagens no próprio banco, para valerem para qualquer tela ou agente
-- (painel, lançamento manual, WhatsApp). Cálculo sempre pelo sistema, nunca pela IA.
--
-- 1. Período: um motorista, um cavalo e cada reboque só podem estar em UM período aberto.
-- 2. Lançamento só entra em período existente, da mesma empresa e não fechado (fim do
--    "fallback" que jogava lançamento no período de outro motorista).
-- 3. Ao conferir diesel, ARLA ou despesa, o banco grava a linha no livro_custo (idempotente,
--    uma linha por lançamento de origem). Ao cancelar, a linha do livro é cancelada.
-- 4. Ao fechar o período, as diárias viram uma linha no livro_custo; ao reabrir, ela é cancelada.
-- 5. acerto_periodo(): crédito, abatimentos e resultado, só com lançamentos conferidos.
-- Nada é apagado: cancelar exige motivo.

-- ---------- Colunas novas ----------
alter table public.periodo_viagens add column if not exists teste boolean not null default false;
alter table public.periodo_viagens add column if not exists observacoes text;
alter table public.abastecimento_diesel add column if not exists cancelado_motivo text;
alter table public.abastecimento_arla add column if not exists cancelado_motivo text;
alter table public.despesa_viagem add column if not exists cancelado_motivo text;
alter table public.adiantamento add column if not exists cancelado_motivo text;
alter table public.viagem_carga add column if not exists cancelado_motivo text;

-- ---------- 1. Um período aberto por motorista e por cavalo ----------
create unique index if not exists periodo_aberto_por_motorista
  on public.periodo_viagens (empresa_id, motorista_id)
  where status = 'aberto' and motorista_id is not null;

create unique index if not exists periodo_aberto_por_cavalo
  on public.periodo_viagens (empresa_id, cavalo_placa)
  where status = 'aberto';

create or replace function public.vf_periodo_regras()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  conflito record;
  placa text;
begin
  new.cavalo_placa := upper(trim(new.cavalo_placa));
  new.reboque01_placa := nullif(upper(trim(coalesce(new.reboque01_placa, ''))), '');
  new.reboque02_placa := nullif(upper(trim(coalesce(new.reboque02_placa, ''))), '');

  if new.reboque01_placa is not null and new.reboque01_placa = new.reboque02_placa then
    raise exception 'O reboque % foi informado duas vezes no mesmo conjunto.', new.reboque01_placa;
  end if;

  -- número da prestação sequencial por empresa
  if new.prestacao_numero is null then
    select coalesce(max(prestacao_numero), 0) + 1 into new.prestacao_numero
      from public.periodo_viagens where empresa_id = new.empresa_id;
  end if;

  if new.status = 'aberto' then
    foreach placa in array array[new.reboque01_placa, new.reboque02_placa] loop
      continue when placa is null;
      select p.prestacao_numero, p.cavalo_placa into conflito
        from public.periodo_viagens p
       where p.empresa_id = new.empresa_id
         and p.status = 'aberto'
         and p.id <> new.id
         and placa in (p.cavalo_placa, p.reboque01_placa, p.reboque02_placa)
       limit 1;
      if found then
        raise exception 'O reboque % já está no período aberto #% (cavalo %). Um reboque não pode estar em dois períodos abertos ao mesmo tempo.',
          placa, conflito.prestacao_numero, conflito.cavalo_placa;
      end if;
    end loop;
  end if;

  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists trg_vf_periodo_regras on public.periodo_viagens;
create trigger trg_vf_periodo_regras
  before insert or update on public.periodo_viagens
  for each row execute function public.vf_periodo_regras();

-- ---------- 2. Lançamento só em período válido ----------
create or replace function public.vf_lancamento_periodo_valido()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  p record;
begin
  if new.periodo_id is null then
    raise exception 'Lançamento sem período: abra um período de viagens antes de lançar.';
  end if;
  select empresa_id, status into p from public.periodo_viagens where id = new.periodo_id;
  if not found then
    raise exception 'Período de viagens não encontrado.';
  end if;
  if p.empresa_id <> new.empresa_id then
    raise exception 'O lançamento e o período são de empresas diferentes.';
  end if;
  if tg_op = 'INSERT' and p.status = 'fechado' then
    raise exception 'O período está fechado. Reabra o período para lançar.';
  end if;
  if new.situacao = 'cancelado' and coalesce(trim(new.cancelado_motivo), '') = '' then
    raise exception 'Para cancelar um lançamento é obrigatório informar o motivo.';
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['abastecimento_diesel','abastecimento_arla','despesa_viagem','adiantamento','viagem_carga'] loop
    execute format('drop trigger if exists trg_vf_lancamento_periodo on public.%I', t);
    execute format('create trigger trg_vf_lancamento_periodo before insert or update on public.%I
                    for each row execute function public.vf_lancamento_periodo_valido()', t);
  end loop;
end $$;

-- ---------- 3. Conferido vira linha no livro_custo ----------
create or replace function public.vf_litros_br(p numeric)
returns text language sql immutable set search_path = public as $$
  select replace(rtrim(to_char(p, 'FM9999990.##'), '.'), '.', ',')
$$;

-- Função única para as três tabelas: lê os campos via jsonb (as tabelas têm colunas diferentes).
create or replace function public.vf_lancamento_para_livro()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  j jsonb := to_jsonb(new);
  per record;
  v_caminhao uuid;
  v_categoria categoria_custo;
  v_origem_tipo text;
  v_descricao text;
  v_valor numeric;
  v_litros numeric;
  v_km integer;
  v_placa text;
begin
  -- só age quando a situação muda (ou quando o conferido é editado)
  if tg_op = 'UPDATE' and new.situacao = old.situacao and new.situacao <> 'conferido' then
    return new;
  end if;

  if tg_table_name = 'abastecimento_diesel' then
    v_categoria := 'diesel'; v_origem_tipo := 'abastecimento_diesel';
    v_valor := (j->>'valor_total')::numeric; v_litros := (j->>'litros')::numeric;
    v_km := (j->>'km')::integer;
    v_descricao := 'Diesel ' || vf_litros_br(v_litros) || ' L' || coalesce(' — ' || (j->>'posto_nome'), '');
  elsif tg_table_name = 'abastecimento_arla' then
    v_categoria := 'arla'; v_origem_tipo := 'abastecimento_arla';
    v_valor := (j->>'valor_total')::numeric; v_litros := (j->>'litros')::numeric;
    v_km := (j->>'km')::integer;
    v_descricao := 'ARLA 32 ' || vf_litros_br(v_litros) || ' L' || coalesce(' — ' || (j->>'posto_nome'), '');
  else
    v_categoria := 'despesa_de_viagem'; v_origem_tipo := 'despesa';
    v_valor := (j->>'valor')::numeric; v_litros := null; v_km := null;
    v_descricao := trim(coalesce(j->>'categoria', 'Despesa') || coalesce(' — ' || (j->>'descricao'), ''));
  end if;

  if new.situacao = 'cancelado' then
    update public.livro_custo
       set situacao = 'cancelado', cancelado_motivo = j->>'cancelado_motivo'
     where lancamento_origem_tipo = v_origem_tipo and lancamento_origem_id = new.id::text
       and situacao <> 'cancelado';
    return new;
  end if;

  if new.situacao = 'a_conferir' then
    -- voltou para conferência: a linha do livro deixa de valer
    update public.livro_custo
       set situacao = 'cancelado', cancelado_motivo = 'Lançamento voltou para conferência'
     where lancamento_origem_tipo = v_origem_tipo and lancamento_origem_id = new.id::text
       and situacao <> 'cancelado';
    return new;
  end if;

  -- conferido
  select * into per from public.periodo_viagens where id = new.periodo_id;
  v_placa := upper(coalesce(j->>'cavalo_placa', per.cavalo_placa));
  select id into v_caminhao from public.caminhao
   where empresa_id = new.empresa_id and placa = v_placa limit 1;

  update public.livro_custo set
    data = (j->>'data')::date, caminhao_id = v_caminhao, motorista_id = per.motorista_id,
    descricao = v_descricao, valor = v_valor, litros = v_litros, km = v_km,
    fonte = (j->>'origem')::fonte_custo, situacao = 'conferido',
    cnpj_emitente = j->>'cnpj_emitente', chave_nota = j->>'chave_acesso_nfe',
    link_comprovante = j->>'foto_comprovante',
    conferido_por = j->>'conferido_por', conferido_em = (j->>'conferido_em')::timestamptz
   where lancamento_origem_tipo = v_origem_tipo and lancamento_origem_id = new.id::text
     and situacao <> 'cancelado';

  if not found then
    insert into public.livro_custo (
      empresa_id, data, caminhao_id, motorista_id, categoria, descricao, valor, litros, km,
      origem, fonte, situacao, cnpj_emitente, chave_nota, link_comprovante,
      lancamento_origem_tipo, lancamento_origem_id, criado_por, conferido_por, conferido_em
    ) values (
      new.empresa_id, (j->>'data')::date, v_caminhao, per.motorista_id, v_categoria, v_descricao,
      v_valor, v_litros, v_km, 'viagem', (j->>'origem')::fonte_custo, 'conferido',
      j->>'cnpj_emitente', j->>'chave_acesso_nfe', j->>'foto_comprovante',
      v_origem_tipo, new.id::text, j->>'criado_por', j->>'conferido_por',
      coalesce((j->>'conferido_em')::timestamptz, now())
    );
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['abastecimento_diesel','abastecimento_arla','despesa_viagem'] loop
    execute format('drop trigger if exists trg_vf_lancamento_livro on public.%I', t);
    execute format('create trigger trg_vf_lancamento_livro after insert or update on public.%I
                    for each row execute function public.vf_lancamento_para_livro()', t);
  end loop;
end $$;

-- ---------- 4. Diárias entram no livro ao fechar o período ----------
create or replace function public.vf_periodo_diarias_livro()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total numeric;
  v_caminhao uuid;
begin
  if new.status = old.status then
    return new;
  end if;

  if new.status = 'fechado' then
    select coalesce(sum(valor), 0) into v_total from public.diaria_dia where periodo_id = new.id;
    if v_total > 0 then
      select id into v_caminhao from public.caminhao
       where empresa_id = new.empresa_id and placa = new.cavalo_placa limit 1;
      insert into public.livro_custo (
        empresa_id, data, caminhao_id, motorista_id, categoria, descricao, valor,
        origem, fonte, situacao, lancamento_origem_tipo, lancamento_origem_id, conferido_em
      ) values (
        new.empresa_id, coalesce(new.data_hora_final, now())::date, v_caminhao, new.motorista_id,
        'diaria', 'Diárias da prestação #' || new.prestacao_numero, v_total,
        'viagem', 'lancado_pelo_gestor', 'conferido', 'diaria_periodo', new.id::text, now()
      );
    end if;
  elsif old.status = 'fechado' then
    update public.livro_custo
       set situacao = 'cancelado', cancelado_motivo = 'Período reaberto'
     where lancamento_origem_tipo = 'diaria_periodo' and lancamento_origem_id = new.id::text
       and situacao <> 'cancelado';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_vf_periodo_diarias_livro on public.periodo_viagens;
create trigger trg_vf_periodo_diarias_livro
  after update on public.periodo_viagens
  for each row execute function public.vf_periodo_diarias_livro();

-- ---------- 5. Acerto do período (só conferidos) ----------
create or replace function public.acerto_periodo(p_periodo uuid)
returns table (
  saldo_anterior numeric,
  total_adiantamentos numeric,
  credito numeric,
  total_diarias numeric,
  total_despesas numeric,
  total_combustivel_pago_motorista numeric,
  total_abater numeric,
  resultado numeric,
  texto text
)
language sql
stable
security invoker
set search_path = public
as $$
  with p as (select * from periodo_viagens where id = p_periodo),
  v as (
    select
      (select saldo_anterior from p) as saldo,
      (select coalesce(sum(valor), 0) from adiantamento where periodo_id = p_periodo and situacao = 'conferido') as adi,
      (select coalesce(sum(valor), 0) from diaria_dia where periodo_id = p_periodo) as dia,
      (select coalesce(sum(valor), 0) from despesa_viagem where periodo_id = p_periodo and situacao = 'conferido') as desp,
      (select coalesce(sum(valor_total), 0) from abastecimento_diesel where periodo_id = p_periodo and situacao = 'conferido' and pago_por = 'motorista')
      + (select coalesce(sum(valor_total), 0) from abastecimento_arla where periodo_id = p_periodo and situacao = 'conferido' and pago_por = 'motorista') as comb
  )
  select saldo, adi, saldo + adi, dia, desp, comb, dia + desp + comb,
         (saldo + adi) - (dia + desp + comb),
         case
           when (saldo + adi) - (dia + desp + comb) < 0
             then 'Empresa paga ao motorista R$ ' || replace(to_char(abs((saldo + adi) - (dia + desp + comb)), 'FM9999999990.00'), '.', ',')
           when (saldo + adi) - (dia + desp + comb) > 0
             then 'Motorista devolve à empresa R$ ' || replace(to_char((saldo + adi) - (dia + desp + comb), 'FM9999999990.00'), '.', ',')
           else 'Acerto zerado'
         end
    from v;
$$;

grant execute on function public.acerto_periodo(uuid) to authenticated;
