-- Migração 0004 — Corretiva da importação (0003):
-- 1. A subconsulta do motorista M23 na 0003 não era correlacionada e marcou
--    motorista_principal_id em reboques AVULSOS que devem ficar SEM motorista
--    (PGH0470 e PGL0469 — "reboque avulso, sem trator, sem motorista").
-- 2. SQPFB04 é reboque do 2º conjunto do PDH0469 (José Rogério Torres da Silva, M14).
-- 3. PCS0469 ficou sem o volume de 9.000 L.

update public.caminhao
   set motorista_principal_id = null
 where empresa_id = '11111111-1111-1111-1111-111111111111'
   and placa in ('PGH0470', 'PGL0469');

update public.caminhao r
   set motorista_principal_id = m.id,
       identificacao = 'Reboque do 2º conjunto do PDH0469 — volume 51.000 L (planilha)'
  from public.motorista m
 where r.empresa_id = '11111111-1111-1111-1111-111111111111'
   and r.placa = 'SQPFB04'
   and m.empresa_id = r.empresa_id
   and m.codigo = 'M14';

update public.caminhao
   set capacidade_tanques_litros = 9000
 where empresa_id = '11111111-1111-1111-1111-111111111111'
   and placa = 'PCS0469';
