-- Migração 0002 — ajustes de semente para provar os exemplos das seções 5.1 e 5.2:
-- Caminhão 07: R$ 41.200 ÷ 10.000 km = R$ 4,12/km; base 2,00 km/l → esperado 5.000 L,
-- real 4.800 L a R$ 6,00 → economia R$ 1.200 (diesel do mês).
-- A exceção de consumo 14% acima da base fica no Caminhão 12 (não no 07, cujo mês
-- demonstra economia).

-- Caminhão 07: base de consumo 2,00 km/l
update public.caminhao
   set linha_base_carregado_kml = 2.00,
       media_referencia_kml = 2.00
 where empresa_id = '22222222-2222-2222-2222-222222222222' and apelido = 'Caminhão 07';

update public.linha_base
   set kml_carregado = 2.00
 where empresa_id = '22222222-2222-2222-2222-222222222222'
   and caminhao_id = (select id from public.caminhao
                       where empresa_id = '22222222-2222-2222-2222-222222222222'
                         and apelido = 'Caminhão 07');

-- Completa o livro do Caminhão 07 para R$ 41.200 conferidos no mês
insert into public.livro_custo (empresa_id, data, caminhao_id, categoria, descricao, valor,
                                origem, fonte, situacao)
select '22222222-2222-2222-2222-222222222222', date '2027-11-10', c.id, 'diaria',
       'Diárias do motorista — Caminhão 07', 780.00, 'viagem', 'lancado_pelo_gestor', 'conferido'
  from public.caminhao c
 where c.empresa_id = '22222222-2222-2222-2222-222222222222' and c.apelido = 'Caminhão 07';

-- Exceção de consumo passa para o Caminhão 12
update public.excecao
   set titulo = 'Caminhão 12 gasta 14% mais diesel que o normal há 3 semanas, mesmo com a manutenção em dia.',
       descricao = 'Base 1,84 km/l; média real 1,58 km/l. Causa provável: bicos injetores. Revisão orçada em R$ 1.850. Prejuízo atual: cerca de R$ 3.100 por mês.',
       caminhao_id = (select id from public.caminhao
                       where empresa_id = '22222222-2222-2222-2222-222222222222'
                         and apelido = 'Caminhão 12')
 where empresa_id = '22222222-2222-2222-2222-222222222222'
   and tipo = 'consumo';

-- A decisão do cliente ligada a essa exceção segue o novo texto
update public.decisao_cliente d
   set titulo = e.titulo, explicacao = e.descricao
  from public.excecao e
 where d.excecao_id = e.id
   and e.empresa_id = '22222222-2222-2222-2222-222222222222'
   and e.tipo = 'consumo';
