-- Migração 0005 — Correção dos conjuntos da Transalcool contra a planilha oficial
-- "Relação de Conjunto de Veículos e Motoristas" (conferência de 2026-12-18).
-- Correções pontuais de DADOS apenas na Transalcool (11111111-1111-1111-1111-111111111111).
-- A empresa DEMONSTRAÇÃO (22222222-2222-2222-2222-222222222222) NÃO é tocada.
-- PGD0469 não é alterado: o dono decidirá separadamente entre PGD0469 e PDE0469.

-- ---------------------------------------------------------------------------
-- 1. PDI0469: é CAVALO do conjunto de José Rogério Torres da Silva (M14),
--    51.000 L — estava cadastrado como reboque.
-- ---------------------------------------------------------------------------
update public.caminhao c
   set tipo = 'cavalo',
       capacidade_tanques_litros = 51000,
       motorista_principal_id = m.id,
       identificacao = 'PDI0469',
       atualizado_em = now()
  from public.motorista m
 where c.empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and c.placa = 'PDI0469'
   and m.empresa_id = c.empresa_id
   and m.codigo = 'M14';

-- ---------------------------------------------------------------------------
-- 2. Placas lidas errado da foto (renomear placa, apelido e identificação).
-- ---------------------------------------------------------------------------

-- 2a. SOF0469 → SOF9B04: reboque 01 do conjunto do M14 (cavalo PDI0469).
update public.caminhao c
   set placa = 'SOF9B04',
       apelido = 'SOF9B04',
       identificacao = 'SOF9B04',
       motorista_principal_id = m.id,
       atualizado_em = now()
  from public.motorista m
 where c.empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and c.placa = 'SOF0469'
   and m.empresa_id = c.empresa_id
   and m.codigo = 'M14';

-- 2b. KHGBH05 → KHG0H05: reboque do conjunto do Valmir (M19).
update public.caminhao
   set placa = 'KHG0H05',
       apelido = 'KHG0H05',
       identificacao = 'KHG0H05',
       atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and placa = 'KHGBH05';

-- 2c. PES5187 → PES5I87: reboque do conjunto do Diogo (M22).
update public.caminhao
   set placa = 'PES5I87',
       apelido = 'PES5I87',
       identificacao = 'PES5I87',
       atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and placa = 'PES5187';

-- 2d. SOE9I18 → SOE9J18: cavalo do José Marcionilo (M21), 60.000 L.
update public.caminhao
   set placa = 'SOE9J18',
       apelido = 'SOE9J18',
       identificacao = 'SOE9J18',
       atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and placa = 'SOE9I18';

-- 2e. UJF1D21 → UIF1D21: cavalo do José Severino (M18), 61.000 L.
update public.caminhao
   set placa = 'UIF1D21',
       apelido = 'UIF1D21',
       identificacao = 'UIF1D21',
       atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and placa = 'UJF1D21';

-- ---------------------------------------------------------------------------
-- 3. Reboques que faltam (seguem o padrão das demais linhas de reboque:
--    montadora/modelo "Não informado", sem capacidade própria — o volume do
--    conjunto fica no cavalo).
-- ---------------------------------------------------------------------------
insert into public.caminhao (
  empresa_id, placa, apelido, tipo, montadora, modelo, ano,
  capacidade_tanques_litros, motorista_principal_id, identificacao,
  status, ativo
)
select e.id, v.placa, v.placa, 'reboque', 'Não informado', 'Não informado', 1970,
       null::numeric, m.id, v.placa,
       'ativo', true
  from (values
         ('PDJ0469', 'M13'),   -- reboque 02 do conjunto de PDH0469 (Carlos Eduardo), 62.000 L
         ('SOF0J46', 'M17')    -- reboque do conjunto de SNZ9J89 (Amaro), 51.000 L
       ) as v(placa, codigo_motorista)
  join public.empresa e
    on e.id = '11111111-1111-1111-1111-111111111111'::uuid
  join public.motorista m
    on m.empresa_id = e.id
   and m.codigo = v.codigo_motorista
on conflict (empresa_id, placa) do nothing;

-- ---------------------------------------------------------------------------
-- 4. SQPFB04: não existe na planilha oficial (artefato da leitura da foto).
--    Desativar, sem apagar.
-- ---------------------------------------------------------------------------
update public.caminhao
   set ativo = false,
       atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and placa = 'SQPFB04';

-- ---------------------------------------------------------------------------
-- 5. Motorista M21: nome correto é "José Marcionilo de Barros Campelo"
--    (tabela restrita motorista_contato) e apelido "José Marcionilo".
-- ---------------------------------------------------------------------------
update public.motorista_contato
   set nome = 'José Marcionilo de Barros Campelo'
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and motorista_id in (
         select id from public.motorista
          where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
            and codigo = 'M21'
       )
   and nome <> 'José Marcionilo de Barros Campelo';

update public.motorista
   set apelido = 'José Marcionilo',
       atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'::uuid
   and codigo = 'M21'
   and apelido <> 'José Marcionilo';
