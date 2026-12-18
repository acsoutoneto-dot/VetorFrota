-- Correções de dados da Transalcool (lidas errado na foto da planilha de conjuntos).
-- Nada além disto; a DEMONSTRAÇÃO não é tocada.

-- 1. Placa ambígua PD6O469 era, na verdade, PGD0469 (erro de leitura da imagem).
update public.caminhao
   set placa = 'PGD0469',
       apelido = 'PGD0469',
       identificacao = 'PGD0469'
 where empresa_id = '11111111-1111-1111-1111-111111111111'
   and placa = 'PD6O469';

-- 2. PCT6E59: "Até 5000 Kg" era volume, não carga seca. O caminhão carrega álcool
--    fracionado em recipientes menores (tanques de 1000 L ou bombonas de 200/100/50/30/25 L).
update public.caminhao
   set capacidade_tanques_litros = 5000,
       identificacao = 'Cavalo — volume fracionado (tanques/bombonas menores)'
 where empresa_id = '11111111-1111-1111-1111-111111111111'
   and placa = 'PCT6E59';
