-- Um dia só pode ter uma diária na mesma prestação (evita pagar o dia duas vezes).
create unique index if not exists diaria_dia_unica_por_dia
  on public.diaria_dia (periodo_id, data);
