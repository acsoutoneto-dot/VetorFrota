-- Migração 0003 — Importação da planilha "Relação de Conjunto de Veículos e Motoristas"
-- (Transalcool) nas tabelas caminhao e motorista.
--
-- Regras do usuário:
-- 1. Motorista: cadastro visível só com primeiro + segundo nome, código interno sequencial
--    (M01, M02...). Nome completo, CPF e telefone ficam só em motorista_contato.
-- 2. Reboque sem cavalo atrelado (Férias, Sem vínculo, avulsos) fica sem trator e sem
--    motorista vinculado: caminhao.motorista_principal_id aceita vazio.
-- 3. A empresa DEMONSTRAÇÃO não é tocada.
-- 4. Substituição dos dados de exemplo da Transalcool: os 3 motoristas M01–M03 de exemplo
--    são marcados ativo = false (nada é apagado).
--
-- Dados de origem: screenshot da planilha enviado pelo usuário (transcrição no briefing).

-- ============ 1. Desativar os motoristas de exemplo da Transalcool (M01–M03) ============
update public.motorista
   set ativo = false, atualizado_em = now()
 where empresa_id = '11111111-1111-1111-1111-111111111111'
   and not exists (
     select 1 from public.motorista_contato c
      where c.motorista_id = motorista.id
        and c.nome in (
          'José Victor Vieira','Jair José Gomes da Silva','Fabio Borba da Silva',
          'Orlando Vitor Vieira','Gilvan Monteiro da Silva','Israel Ferreira Ramos Filho',
          'Fabio Fabiano da Silva','Walter Lima Barbosa','José Adriano de Araujo Barbosa',
          'Carlos Eduardo Silva de Arruda','José Rogério Torres da Silva',
          'José Carlos de Sousa','Robson Matias da Silva','Amaro Alves de Lima',
          'José Severino da Silva','Valmir da Silva Santos','Wedson Ferreira da Silva',
          'José Marcolino de Barros Campelo','Diogo Raimundo dos Santos',
          'Misael Carlos da Silva'
        )
   );

-- ============ 2. Motoristas (nome completo → motorista_contato; apelido → primeiro+segundo) ============
-- Código: sequência M04..M23 (M01–M03 foram os exemplos e continuam reservando o código,
-- mesmo desativados). Nomes completos em ordem da planilha.
with novos(nome_completo, seq) as (
  values
    ('José Victor Vieira',                  1),
    ('Jair José Gomes da Silva',            2),
    ('Fabio Borba da Silva',                3),
    ('Orlando Vitor Vieira',                4),
    ('Gilvan Monteiro da Silva',            5),
    ('Israel Ferreira Ramos Filho',         6),
    ('Fabio Fabiano da Silva',              7),
    ('Walter Lima Barbosa',                 8),
    ('José Adriano de Araujo Barbosa',      9),
    ('Carlos Eduardo Silva de Arruda',     10),
    ('José Rogério Torres da Silva',       11),
    ('José Carlos de Sousa',               12),
    ('Robson Matias da Silva',             13),
    ('Amaro Alves de Lima',                14),
    ('José Severino da Silva',             15),
    ('Valmir da Silva Santos',             16),
    ('Wedson Ferreira da Silva',           17),
    ('José Marcolino de Barros Campelo',   18),
    ('Diogo Raimundo dos Santos',          19),
    ('Misael Carlos da Silva',             20)
),
inseridos as (
  insert into public.motorista (empresa_id, codigo, apelido)
  select '11111111-1111-1111-1111-111111111111',
         'M' || lpad((3 + n.seq)::text, 2, '0'),
         split_part(n.nome_completo, ' ', 1) || ' ' || split_part(n.nome_completo, ' ', 2)
    from novos n
  on conflict (empresa_id, codigo) do nothing
  returning id, codigo
),
pares as (
  select n.seq, 'M' || lpad((3 + n.seq)::text, 2, '0') as codigo, n.nome_completo from novos n
)
insert into public.motorista_contato (motorista_id, empresa_id, nome)
select i.id, '11111111-1111-1111-1111-111111111111', p.nome_completo
  from inseridos i
  join pares p on p.codigo = i.codigo;

-- ============ 3. Caminhões: cavalos mecânicos ============
-- montadora/modelo/ano são NOT NULL no schema; a planilha não traz — "não informado".
insert into public.caminhao (empresa_id, placa, apelido, tipo, montadora, modelo, ano,
                             identificacao, status, ativo)
select '11111111-1111-1111-1111-111111111111', p.cavalo, p.cavalo, 'cavalo'::public.tipo_veiculo,
       'Não informado', 'Não informado', 1970, p.cavalo, 'ativo'::public.status_veiculo, true
  from (values
    ('HPX1E81', 1), ('QYS0G93', 2), ('QYS0H43', 3), ('QYS0I03', 4), ('PCS0469', 5),
    ('PCT6E59', 6), ('SNM0E98', 7), ('PCT0469', 8), ('PDG0469', 9), ('SNL2F27', 10),
    ('PDH0469', 11), ('SNL2G87', 12), ('SNZ9F89', 13), ('SNZ9J89', 14), ('UJF1D21', 15),
    ('PD6O469', 16), ('SNZ9G59', 17), ('SOE9I18', 18), ('SOE0A99', 19)
  ) as p(cavalo, ordem)
on conflict (empresa_id, placa) do nothing;

-- Observações por cavalo, conforme a planilha (transcrição):
update public.caminhao c
   set identificacao = 'Cavalo — Até 5000 Kg (carga seca, sem volume em litros)'
 where c.empresa_id = '11111111-1111-1111-1111-111111111111'
   and c.placa = 'PCT6E59';

update public.caminhao c
   set identificacao = 'Cavalo — placa ambígua na planilha; conferir com a Transalcool'
 where c.empresa_id = '11111111-1111-1111-1111-111111111111'
   and c.placa = 'PD6O469';

-- ============ 4. Caminhões: reboques (com ou sem cavalo atrelado) ============
insert into public.caminhao (empresa_id, placa, apelido, tipo, montadora, modelo, ano,
                             identificacao, status, ativo, motorista_principal_id)
select '11111111-1111-1111-1111-111111111111', p.reb, p.reb, 'reboque'::public.tipo_veiculo,
       'Não informado', 'Não informado', 1970, p.reb, 'ativo'::public.status_veiculo, true,
       (select m.id from public.motorista m
         where m.empresa_id = '11111111-1111-1111-1111-111111111111'
           and m.codigo = 'M23')  -- Misael Carlos da Silva (reboque avulso com motorista)
  from (values
    ('PDY2D67', 1), ('PDY2D87', 2), ('FWJ6989', 3), ('GBM5767', 4), ('SOG1B50', 5),
    ('PDE6308', 6), ('PDE6238', 7), ('PDL0469', 8), ('PDI0469', 9), ('SQPFB04', 10),
    ('PCC0469', 11), ('PCD0469', 12), ('PEK1H37', 13), ('PEK1F67', 14), ('SOF0469', 15),
    ('KJO0469', 16), ('PEU0470', 17), ('KHGBH05', 18), ('KHG4D75', 19),
    ('PCP0469', 20), ('PCQ0469', 21), ('PCB0469', 22), ('PCH0469', 23),
    ('PES5J17', 24), ('PES5187', 25),
    ('PGH0470', 26), ('PGL0469', 27), ('PGO3D39', 28)
  ) as p(reb, ordem)
on conflict (empresa_id, placa) do nothing;

-- ============ 5. Capacidade de volume dos conjuntos ============
-- O volume da planilha é do CONJUNTO (cavalo + reboques). Fica no cavalo como
-- capacidade_tanques_litros; PCT6E59 não tem volume (carga seca, registrado como observação).
with volumes(placa, litros) as (
  values
    ('HPX1E81', 15000), ('QYS0G93', 25000), ('QYS0H43', 25000), ('QYS0I03', 15000),
    ('SNM0E98', 60000), ('PCT0469', 62000), ('PDG0469', 50000), ('SNL2F27', 60000),
    ('PDH0469', 62000), ('SNL2G87', 61000), ('SNZ9F89', 61000), ('SNZ9J89', 51000),
    ('UJF1D21', 61000), ('PD6O469', 61000), ('SNZ9G59', 62000), ('SOE9I18', 60000),
    ('SOE0A99', 61000)
)
update public.caminhao c
   set capacidade_tanques_litros = v.litros
  from volumes v
 where c.empresa_id = '11111111-1111-1111-1111-111111111111'
   and c.placa = v.placa;

-- ============ 6. Vínculo motorista principal dos cavalos ============
with conjuntos(cavalo, seq) as (
  values
    ('HPX1E81', 1), ('QYS0G93', 2), ('QYS0H43', 3), ('QYS0I03', 4), ('PCS0469', 5),
    ('PCT6E59', 6), ('SNM0E98', 7), ('PCT0469', 8), ('PDG0469', 9), ('SNL2F27', 10),
    ('PDH0469', 11), ('SNL2G87', 12), ('SNZ9F89', 13), ('SNZ9J89', 14), ('UJF1D21', 15),
    ('PD6O469', 16), ('SNZ9G59', 17), ('SOE9I18', 18), ('SOE0A99', 19)
),
motoristas_planilha(cavalo, nome_completo) as (
  values
    ('HPX1E81', 'José Victor Vieira'),
    ('QYS0G93', 'Jair José Gomes da Silva'),
    ('QYS0H43', 'Fabio Borba da Silva'),
    ('QYS0I03', 'Orlando Vitor Vieira'),
    ('PCS0469', 'Gilvan Monteiro da Silva'),
    ('PCT6E59', 'Gilvan Monteiro da Silva'),
    ('SNM0E98', 'Israel Ferreira Ramos Filho'),
    ('PCT0469', 'Fabio Fabiano da Silva'),
    ('PDG0469', 'Walter Lima Barbosa'),
    ('SNL2F27', 'José Adriano de Araujo Barbosa'),
    ('PDH0469', 'Carlos Eduardo Silva de Arruda'),
    ('SNL2G87', 'José Carlos de Sousa'),
    ('SNZ9F89', 'Robson Matias da Silva'),
    ('SNZ9J89', 'Amaro Alves de Lima'),
    ('UJF1D21', 'José Severino da Silva'),
    ('PD6O469', 'Valmir da Silva Santos'),
    ('SNZ9G59', 'Wedson Ferreira da Silva'),
    ('SOE9I18', 'José Marcolino de Barros Campelo'),
    ('SOE0A99', 'Diogo Raimundo dos Santos')
)
update public.caminhao c
   set motorista_principal_id = m.id
  from motoristas_planilha mp
  join public.motorista_contato mc on mc.nome = mp.nome_completo
                                   and mc.empresa_id = '11111111-1111-1111-1111-111111111111'
  join public.motorista m on m.id = mc.motorista_id
 where c.empresa_id = '11111111-1111-1111-1111-111111111111'
   and c.placa = mp.cavalo;

-- Reboques atrelados: herdam o motorista do cavalo do conjunto (o campo registra o
-- motorista responsável pela operação daquele veículo na planilha).
with conjuntos(cavalo, reb1, reb2) as (
  values
    ('SNM0E98', 'PDY2D67', 'PDY2D87'), ('PCT0469', 'FWJ6989', 'GBM5767'),
    ('PDG0469', 'SOG1B50', null),      ('SNL2F27', 'PDE6308', 'PDE6238'),
    ('PDH0469', 'PDL0469', 'PDI0469'), ('SNL2G87', 'PCC0469', 'PCD0469'),
    ('SNZ9F89', 'PEK1H37', 'PEK1F67'), ('SNZ9J89', 'SOF0469', null),
    ('UJF1D21', 'KJO0469', 'PEU0470'), ('PD6O469', 'KHGBH05', 'KHG4D75'),
    ('SNZ9G59', 'PCP0469', 'PCQ0469'), ('SOE9I18', 'PCB0469', 'PCH0469'),
    ('SOE0A99', 'PES5J17', 'PES5187')
)
update public.caminhao r
   set motorista_principal_id = c.motorista_principal_id
  from conjuntos j
  join public.caminhao c on c.empresa_id = '11111111-1111-1111-1111-111111111111'
                        and c.placa = j.cavalo
 where r.empresa_id = '11111111-1111-1111-1111-111111111111'
   and (r.placa = j.reb1 or r.placa = j.reb2);

-- Gilvan Monteiro da Silva opera dois conjuntos (PCS0469 e PCT6E59): o motorista
-- principal da planilha é registrado em ambos os cavalos.
