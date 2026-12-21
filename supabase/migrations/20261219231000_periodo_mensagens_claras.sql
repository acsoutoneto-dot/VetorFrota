-- Mensagens claras (em vez do erro técnico de índice) quando o motorista ou o cavalo já
-- estão num período aberto. Os índices únicos parciais continuam como garantia final.
create or replace function public.vf_periodo_mensagens_claras()
returns trigger
language plpgsql
set search_path = public
as $$
declare c record;
begin
  if new.status <> 'aberto' then return new; end if;
  select prestacao_numero, cavalo_placa into c from public.periodo_viagens
   where empresa_id = new.empresa_id and status = 'aberto' and id <> new.id
     and motorista_id = new.motorista_id and new.motorista_id is not null limit 1;
  if found then
    raise exception 'Este motorista já tem o período aberto #% (cavalo %). Feche esse período antes de abrir outro.', c.prestacao_numero, c.cavalo_placa;
  end if;
  select prestacao_numero into c from public.periodo_viagens
   where empresa_id = new.empresa_id and status = 'aberto' and id <> new.id
     and cavalo_placa = upper(trim(new.cavalo_placa)) limit 1;
  if found then
    raise exception 'O cavalo % já está no período aberto #%. Feche esse período antes de abrir outro.', upper(trim(new.cavalo_placa)), c.prestacao_numero;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_vf_periodo_mensagens on public.periodo_viagens;
create trigger trg_vf_periodo_mensagens
  before insert or update on public.periodo_viagens
  for each row execute function public.vf_periodo_mensagens_claras();
