-- Migração 0007 — Motor de exceções (seção 6): funções que avaliam as 4 regras
-- e uma função orquestradora "avaliar_excecoes" pronta para disparar quando houver
-- dado real (telemetria, abastecimentos). Nenhum disparo automático hoje.
-- Limites vêm da tabela empresa (editáveis em Configurações).

create or replace function public.motor_excecoes_consumo()
returns setof public.excecao as $$
declare
  cam_rec record;      -- linha de caminhão da semana
  emp_rec record;      -- limites da empresa
  linhas int;
  kml_medio numeric;
  impacto numeric;
begin
  for emp_rec in select * from public.empresa where ativo loop
    for cam_rec in
      select c.id, c.empresa_id, c.apelido, c.media_referencia_kml
      from public.caminhao c
      where c.empresa_id = emp_rec.id and c.ativo
    loop
      -- últimos 7 dias com telemetria
      select count(*), avg(t.kml) into linhas, kml_medio
      from public.telemetria_diaria t
      where t.empresa_id = cam_rec.empresa_id
        and t.caminhao_id = cam_rec.id
        and t.data > current_date - 8
        and t.kml is not null;

      if linhas >= 7
         and cam_rec.media_referencia_kml is not null
         and kml_medio is not null
         and cam_rec.media_referencia_kml > 0
      then
        -- km/l abaixo da base em mais de X% => exceção
        if (cam_rec.media_referencia_kml - kml_medio) / cam_rec.media_referencia_kml * 100
           > emp_rec.limite_consumo_percentual
        then
          impacto := coalesce(emp_rec.preco_diesel_referencia, 0)
            * greatest(0, (cam_rec.media_referencia_kml - kml_medio))
            * coalesce((select sum(t.km) from public.telemetria_diaria t
                        where t.empresa_id = cam_rec.empresa_id
                          and t.caminhao_id = cam_rec.id
                          and t.data > current_date - 8), 0);
          return query
          insert into public.excecao (empresa_id, tipo, caminhao_id, titulo, descricao,
                                      impacto_mensal, agente, acao_sugerida, status)
          values (cam_rec.empresa_id, 'consumo', cam_rec.id,
                  'Consumo de ' || cam_rec.apelido || ' abaixo da base por 7 dias seguidos',
                  'Base ' || cam_rec.media_referencia_kml::text || ' km/l; média real '
                    || round(kml_medio, 2)::text || ' km/l — queda acima do limite de '
                    || emp_rec.limite_consumo_percentual::text || '%.',
                  round(impacto, 2), 'telemetria',
                  'Revisar bicos injetores e comparar com a telemetria da semana.', 'aberta')
          returning *;
        end if;
      end if;
    end loop;
  end loop;
end $$ language plpgsql security definer set search_path = public;

create or replace function public.motor_excecoes_abastecimento()
returns setof public.excecao as $$
declare
  ab_rec record;       -- cupom suspeito
  emp_rec record;      -- limites da empresa
  cap numeric;
  impacto numeric;
  diferenca numeric;
begin
  for emp_rec in select * from public.empresa where ativo loop
    for ab_rec in
      select ad.id, ad.empresa_id, ad.cavalo_placa, ad.litros, ad.km, ad.data, ad.foto_comprovante
      from public.abastecimento_diesel ad
      where ad.empresa_id = emp_rec.id
        and ad.situacao = 'a_conferir'
        and ad.data > current_date - 8
        and (ad.foto_comprovante is null or ad.cavalo_placa is null)
    loop
      -- sem foto do comprovante: sempre exceção
      if ab_rec.foto_comprovante is null then
        impacto := 0;
        return query
        insert into public.excecao (empresa_id, tipo, titulo, descricao,
                                    impacto_mensal, agente, acao_sugerida, status)
        values (ab_rec.empresa_id, 'abastecimento',
                'Abastecimento sem foto do comprovante — ' || coalesce(ab_rec.cavalo_placa, 'sem placa'),
                'Cupom de ' || ab_rec.litros::text || ' L em ' || to_char(ab_rec.data, 'DD/MM')
                  || ' sem foto anexada. Impossível conferir.',
                null, 'motorista', 'Pedir a foto do cupom ao motorista.', 'aberta')
        returning *;
      else
        -- litros maiores que o aumento medido no tanque além de Y%
        select c.capacidade_tanques_litros into cap
        from public.caminhao c
        where c.empresa_id = ab_rec.empresa_id and c.placa = ab_rec.cavalo_placa;

        if cap is not null and cap > 0 then
          diferenca := ab_rec.litros - cap; -- litros além do tanque cheio (simplificação)
          if diferenca > 0
             and diferenca / ab_rec.litros * 100 > emp_rec.limite_abastecimento_percentual
          then
            impacto := diferenca * coalesce(emp_rec.preco_diesel_referencia, 0);
            return query
            insert into public.excecao (empresa_id, tipo, titulo, descricao,
                                        impacto_mensal, agente, acao_sugerida, status)
            values (ab_rec.empresa_id, 'abastecimento',
                    'Cupom de ' || ab_rec.litros::text || ' L acima do que o tanque de '
                      || coalesce(ab_rec.cavalo_placa, '—') || ' comporta',
                    'Diferença de ' || round(diferenca, 1)::text
                      || ' L entre o cupom e o aumento medido no tanque.',
                    round(impacto, 2), 'telemetria',
                    'Pedir explicação e foto da bomba ao motorista.', 'aberta')
            returning *;
          end if;
        end if;
      end if;
    end loop;
  end loop;
end $$ language plpgsql security definer set search_path = public;

create or replace function public.motor_excecoes_marcha_lenta()
returns setof public.excecao as $$
declare
  cam_rec record;      -- linha de caminhão da semana
  emp_rec record;      -- limites da empresa
  dias int;
  media_min numeric;
  impacto numeric;
begin
  for emp_rec in select * from public.empresa where ativo loop
    for cam_rec in
      select c.id, c.empresa_id, c.apelido
      from public.caminhao c
      where c.empresa_id = emp_rec.id and c.ativo
    loop
      select count(*), avg(t.marcha_lenta_min) into dias, media_min
      from public.telemetria_diaria t
      where t.empresa_id = cam_rec.empresa_id
        and t.caminhao_id = cam_rec.id
        and t.data > current_date - 8
        and t.marcha_lenta_min is not null;

      if dias >= 5 and media_min > emp_rec.limite_marcha_lenta_min_dia then
        impacto := media_min * dias * (coalesce(emp_rec.preco_diesel_referencia, 0) / 60.0) * 2.5;
        return query
        insert into public.excecao (empresa_id, tipo, caminhao_id, titulo, descricao,
                                    impacto_mensal, agente, acao_sugerida, status)
        values (cam_rec.empresa_id, 'marcha_lenta', cam_rec.id,
                cam_rec.apelido || ' com ' || round(media_min)::text
                  || ' min de marcha lenta por dia na semana',
                'Média de ' || round(media_min)::text || ' min/dia, acima do limite de '
                  || emp_rec.limite_marcha_lenta_min_dia::text || ' min.',
                round(impacto, 2), 'telemetria', 'Encaminhar ao treinador humano.', 'aberta')
        returning *;
      end if;
    end loop;
  end loop;
end $$ language plpgsql security definer set search_path = public;

create or replace function public.motor_excecoes_telemetria_sem_dados()
returns setof public.excecao as $$
declare
  cam_rec record;      -- linha de caminhão da semana
  emp_rec record;      -- limites da empresa
  dias int;
begin
  for emp_rec in select * from public.empresa where ativo loop
    for cam_rec in
      select c.id, c.empresa_id, c.apelido
      from public.caminhao c
      where c.empresa_id = emp_rec.id and c.ativo
    loop
      select count(*) into dias
      from public.telemetria_diaria t
      where t.empresa_id = cam_rec.empresa_id
        and t.caminhao_id = cam_rec.id
        and t.data > current_date - (emp_rec.limite_dias_sem_telemetria + 1);

      if dias = 0 then
        return query
        insert into public.excecao (empresa_id, tipo, caminhao_id, titulo, descricao,
                                    impacto_mensal, agente, acao_sugerida, status)
        values (cam_rec.empresa_id, 'telemetria_sem_dados', cam_rec.id,
                cam_rec.apelido || ' sem dados de telemetria há '
                  || emp_rec.limite_dias_sem_telemetria::text || ' dias',
                'O rastreador pode estar desconfigurado ou desligado. Sem dados nos últimos '
                  || emp_rec.limite_dias_sem_telemetria::text || ' dias.',
                null, 'telemetria', 'Acionar a transportadora do rastreador.', 'aberta')
        returning *;
      end if;
    end loop;
  end loop;
end $$ language plpgsql security definer set search_path = public;

-- Orquestrador: chama as 4 regras em ordem. Não disparado por gatilho hoje —
-- fica pronto para o edge function de telemetria chamar quando houver dado real.
create or replace function public.avaliar_excecoes()
returns integer as $$
declare total int := 0;
begin
  total := total + coalesce((select count(*) from public.motor_excecoes_consumo()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_abastecimento()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_marcha_lenta()), 0);
  total := total + coalesce((select count(*) from public.motor_excecoes_telemetria_sem_dados()), 0);
  return total;
end $$ language plpgsql security definer set search_path = public;

comment on function public.avaliar_excecoes() is
  'Motor de exceções (seção 6): consumo, abastecimento, marcha lenta e telemetria sem dados. Chamado quando houver dado real — sem gatilho automático hoje.';
