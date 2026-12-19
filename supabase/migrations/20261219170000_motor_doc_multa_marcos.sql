-- Item 1 (Fase B, cartão Documentos e multas) — refina as regras de documento/multa
-- já criadas na 20261219160000:
--   1. A descrição cita os DIAS RESTANTES ("vence em 20 dias", "VENCIDO há 3 dias"),
--      não apenas a faixa ("vence em até 30 dias").
--   2. UM marco = UMA exceção: ao cruzar 30→15→7 dias a MESMA exceção aberta é
--      atualizada/elevada (título/descrição novos), em vez de criar outra.
--   3. Prioridade no topo quando faltar menos de 7 dias: a Console ordena por prazo,
--      e aqui a faixa vira "URGENTE" para leitura direta.
-- Multa: prazo de indicação do condutor menor que 10 dias, também com dias restantes
-- e atualização da mesma exceção (mesma multa, mesmo prazo).
-- Sem mudança de estrutura: só CREATE OR REPLACE das funções existentes.

create or replace function public.motor_excecoes_documentos()
returns setof public.excecao as $$
declare
  doc_rec record;
  existente record;
  faixa text;
  dono text;
  dias int;
  vencido boolean;
begin
  for doc_rec in
    select d.id, d.empresa_id, d.tipo, d.numero, d.vencimento, d.caminhao_id, d.motorista_id,
           c.apelido as cam_apelido, c.placa as cam_placa, m.codigo as mot_codigo
    from public.documento d
    left join public.caminhao c on c.id = d.caminhao_id
    left join public.motorista m on m.id = d.motorista_id
    where d.vencimento is not null
      and d.vencimento <= current_date + 30   -- janela de 30 dias
      and d.status <> 'renovado'
  loop
    dias := (doc_rec.vencimento - current_date);
    vencido := dias < 0;

    if vencido then
      faixa := 'URGENTE — VENCIDO';
    elsif dias <= 7 then
      faixa := 'URGENTE';
    elsif dias <= 15 then
      faixa := 'Próximo';
    else
      faixa := 'Atenção';
    end if;

    dono := coalesce(doc_rec.cam_apelido, doc_rec.cam_placa, doc_rec.mot_codigo, 'documento');

    -- Marco único: já existe exceção aberta deste documento (mesma empresa, mesmo
    -- caminhão/motorista, mesmo vencimento)? Atualiza/eleva em vez de criar outra.
    select e.* into existente
    from public.excecao e
    where e.tipo = 'documento'
      and e.prazo = doc_rec.vencimento
      and e.empresa_id = doc_rec.empresa_id
      and e.caminhao_id is not distinct from doc_rec.caminhao_id
      and e.motorista_id is not distinct from doc_rec.motorista_id
      and e.status in ('aberta', 'com_a_equipe', 'aguardando_o_cliente')
    limit 1;

    if found then
      update public.excecao
      set titulo = case when vencido
                        then doc_rec.tipo::text || ' de ' || dono || ' VENCIDO em '
                             || to_char(doc_rec.vencimento, 'DD/MM')
                        else doc_rec.tipo::text || ' de ' || dono || ' vence em '
                             || to_char(doc_rec.vencimento, 'DD/MM') || ' — faltam '
                             || dias::text || ' dias' end,
          descricao = 'Documento ' || coalesce(doc_rec.numero, 'sem número') || ' ('
            || doc_rec.tipo::text || ') — ' || faixa || ': ' || dias::text
            || ' dia(s) para o vencimento. Renovar antes de vencer para não impedir a viagem.',
          atualizado_em = now()
      where id = existente.id
      returning * into existente;
      return query select existente.*;
    else
      return query
      insert into public.excecao (empresa_id, tipo, caminhao_id, motorista_id, titulo, descricao,
                                  prazo, agente, acao_sugerida, status)
      values (doc_rec.empresa_id, 'documento', doc_rec.caminhao_id, doc_rec.motorista_id,
              case when vencido
                   then doc_rec.tipo::text || ' de ' || dono || ' VENCIDO em '
                        || to_char(doc_rec.vencimento, 'DD/MM')
                   else doc_rec.tipo::text || ' de ' || dono || ' vence em '
                        || to_char(doc_rec.vencimento, 'DD/MM') || ' — faltam '
                        || dias::text || ' dias' end,
              'Documento ' || coalesce(doc_rec.numero, 'sem número') || ' ('
                || doc_rec.tipo::text || ') — ' || faixa || ': ' || dias::text
                || ' dia(s) para o vencimento. Renovar antes de vencer para não impedir a viagem.',
              doc_rec.vencimento, 'administrativo',
              'Renovar o documento e anexar o novo arquivo na tela Documentos e multas.', 'aberta')
      returning *;
    end if;
  end loop;
end $$ language plpgsql security definer set search_path = public;

create or replace function public.motor_excecoes_multas()
returns setof public.excecao as $$
declare
  mu_rec record;
  existente record;
  dono text;
  dias int;
begin
  for mu_rec in
    select mu.id, mu.empresa_id, mu.infracao, mu.valor, mu.prazo_indicacao, mu.caminhao_id,
           mu.motorista_id, c.apelido as cam_apelido, c.placa as cam_placa
    from public.multa mu
    left join public.caminhao c on c.id = mu.caminhao_id
    where mu.status = 'aguardando_indicacao'
      and mu.prazo_indicacao is not null
      and mu.prazo_indicacao < current_date + 10   -- menos de 10 dias para indicar o condutor
  loop
    dias := (mu_rec.prazo_indicacao - current_date);
    dono := coalesce(mu_rec.cam_apelido, mu_rec.cam_placa, 'multa');

    -- Mesma multa + mesmo prazo com exceção aberta? Atualiza em vez de duplicar.
    select e.* into existente
    from public.excecao e
    where e.tipo = 'multa'
      and e.prazo = mu_rec.prazo_indicacao
      and e.empresa_id = mu_rec.empresa_id
      and e.caminhao_id is not distinct from mu_rec.caminhao_id
      and e.status in ('aberta', 'com_a_equipe', 'aguardando_o_cliente')
    limit 1;

    if found then
      update public.excecao
      set titulo = 'Multa de ' || dono || ': indicação do condutor até '
            || to_char(mu_rec.prazo_indicacao, 'DD/MM') || ' — faltam ' || dias::text || ' dias',
          descricao = 'Prazo de indicação do condutor menor que 10 dias: faltam ' || dias::text
            || ' dia(s). Infração: ' || mu_rec.infracao || '.',
          atualizado_em = now()
      where id = existente.id
      returning * into existente;
      return query select existente.*;
    else
      return query
      insert into public.excecao (empresa_id, tipo, caminhao_id, motorista_id, titulo, descricao,
                                  impacto_mensal, prazo, agente, acao_sugerida, status)
      values (mu_rec.empresa_id, 'multa', mu_rec.caminhao_id, mu_rec.motorista_id,
              'Multa de ' || dono || ': indicação do condutor até '
                || to_char(mu_rec.prazo_indicacao, 'DD/MM') || ' — faltam '
                || dias::text || ' dias',
              'Prazo de indicação do condutor menor que 10 dias: faltam ' || dias::text
                || ' dia(s). Infração: ' || mu_rec.infracao || '.',
              mu_rec.valor, mu_rec.prazo_indicacao, 'administrativo',
              'Indicar o condutor responsável antes do prazo ou recorrer.', 'aberta')
      returning *;
    end if;
  end loop;
end $$ language plpgsql security definer set search_path = public;

-- Orquestrador inalterado (já chama as 6 regras) — repostapor segurança, idêntico.
create or replace function public.avaliar_excecoes()
returns integer as $$
declare total int := 0;
begin
  total := total + coalesce((select count(*) from public.motor_excecoes_consumo()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_abastecimento()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_marcha_lenta()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_telemetria_sem_dados()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_documentos()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_multas()), 0);
  return total;
end $$ language plpgsql security definer set search_path = public;

comment on function public.motor_excecoes_documentos() is
  'Regra Fase B: documento vencendo em 30/15/7 dias — um marco por exceção, que é atualizada ao cruzar o próximo marco; descrição cita os dias restantes.';
comment on function public.motor_excecoes_multas() is
  'Regra Fase B: multa com prazo de indicação do condutor menor que 10 dias — exceção única com dias restantes na descrição.';
