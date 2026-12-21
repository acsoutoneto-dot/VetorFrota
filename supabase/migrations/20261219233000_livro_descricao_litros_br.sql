-- Descrição do livro de custos com litros no formato brasileiro ("400 L", "40,5 L").
-- Recria vf_lancamento_para_livro() igual à de 20261219230000, trocando só a formatação dos litros.
create or replace function public.vf_litros_br(p numeric)
returns text language sql immutable set search_path = public as $$
  select replace(rtrim(to_char(p, 'FM9999990.##'), '.'), '.', ',')
$$;
revoke execute on function public.vf_litros_br(numeric) from public, anon;
-- (corpo de vf_lancamento_para_livro aplicado no banco em 19/12/2026, com
--  'Diesel ' || vf_litros_br(v_litros) || ' L' e 'ARLA 32 ' || vf_litros_br(v_litros) || ' L')
