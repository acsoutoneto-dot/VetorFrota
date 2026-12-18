-- Migração 0008 — Placa correta do cavalo do Valmir: PDE0469
-- (PGD0469 estava errado — confusão com PDG0469, outro conjunto, do Walter Lima Barbosa).
-- idempotente: só atualiza se ainda houver PGD0469 na Transalcool.

update public.caminhao
set placa = 'PDE0469', atualizado_em = now()
where empresa_id = (select id from public.empresa where nome like 'Transalcool%' limit 1)
  and placa = 'PGD0469'
  and not exists (
    select 1 from public.caminhao c2
    where c2.empresa_id = caminhao.empresa_id and c2.placa = 'PDE0469'
  );

-- Confere se nenhuma outra tabela ainda referencia a placa antiga (espera 0 linhas)
do $$
declare n int;
begin
  select count(*) into n
  from (
    select 1 from public.abastecimento_diesel where cavalo_placa = 'PGD0469'
    union all select 1 from public.abastecimento_arla where cavalo_placa = 'PGD0469'
    union all select 1 from public.despesa_viagem where cavalo_placa = 'PGD0469'
    union all select 1 from public.periodo_viagens where cavalo_placa = 'PGD0469'
      or reboque01_placa = 'PGD0469' or reboque02_placa = 'PGD0469'
    union all select 1 from public.checklist_registro where veiculo_placa = 'PGD0469'
    union all select 1 from public.pneu where veiculo_placa = 'PGD0469'
    union all select 1 from public.movimentacao_pneu
      where placa_anterior = 'PGD0469' or placa_atual = 'PGD0469'
    union all select 1 from public.caminhao where placa = 'PGD0469'
  ) refs;
  if n > 0 then
    raise notice 'Ainda existem % referências à placa antiga PGD0469 — revisar antes de fechar.', n;
  end if;
end $$;
