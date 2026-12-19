-- Regra de negócio (cartão Agente do Motorista): um reboque (ou cavalo) não pode
-- estar em dois períodos de viagens ABERTOS ao mesmo tempo. Exigido no banco para
-- valer também quando o lançamento vier de fora do app (WhatsApp/agente).

create or replace function public.periodo_conjunto_disponivel()
returns trigger as $$
declare
  conflitos int;
begin
  if new.status <> 'aberto' then
    return new;
  end if;

  -- cavalo: já tem período aberto?
  select count(*) into conflitos
    from public.periodo_viagens p
   where p.id <> new.id
     and p.empresa_id = new.empresa_id
     and p.status = 'aberto'
     and p.cavalo_placa = new.cavalo_placa;
  if conflitos > 0 then
    raise exception 'O cavalo % já está em um período aberto.', new.cavalo_placa;
  end if;

  -- reboques: nenhum pode repetir em outro período aberto (nem como reboque, nem como cavalo)
  if new.reboque01_placa is not null then
    select count(*) into conflitos
      from public.periodo_viagens p
     where p.id <> new.id
       and p.empresa_id = new.empresa_id
       and p.status = 'aberto'
       and (p.reboque01_placa = new.reboque01_placa
            or p.reboque02_placa = new.reboque01_placa
            or p.cavalo_placa = new.reboque01_placa);
    if conflitos > 0 then
      raise exception 'O reboque % já está em um período aberto.', new.reboque01_placa;
    end if;
  end if;

  if new.reboque02_placa is not null then
    select count(*) into conflitos
      from public.periodo_viagens p
     where p.id <> new.id
       and p.empresa_id = new.empresa_id
       and p.status = 'aberto'
       and (p.reboque01_placa = new.reboque02_placa
            or p.reboque02_placa = new.reboque02_placa
            or p.cavalo_placa = new.reboque02_placa);
    if conflitos > 0 then
      raise exception 'O reboque % já está em um período aberto.', new.reboque02_placa;
    end if;
  end if;

  return new;
end $$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_periodo_conjunto on public.periodo_viagens;
create trigger trg_periodo_conjunto
  before insert or update of cavalo_placa, reboque01_placa, reboque02_placa, status
  on public.periodo_viagens
  for each row execute function public.periodo_conjunto_disponivel();

-- O reboque 02 é opcional: se preenchido, não pode ser igual ao reboque 01.
alter table public.periodo_viagens
  add constraint chk_reboques_distintos
  check (reboque02_placa is null or reboque02_placa <> reboque01_placa);
