-- Marcação "sem telemetria" no veículo (cavalo): quando marcado, o cavalo NÃO
-- dispara o alerta "sem dados" do motor de exceções (regra telemetria_sem_dados).

alter table public.caminhao
  add column if not exists sem_telemetria boolean not null default false;

comment on column public.caminhao.sem_telemetria is
  'Marcado = veículo sem rastreador contratado; o motor de exceções não gera o alerta telemetria_sem_dados para ele.';

grant select, update (sem_telemetria) on table public.caminhao to authenticated;

-- Ajuste da regra telemetria_sem_dados: pula veículos marcados "sem telemetria".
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
        and not coalesce(c.sem_telemetria, false)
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

-- Exceções "sem dados" já abertas para veículos marcados são descartadas.
update public.excecao e
   set status = 'descartada',
       atualizado_em = now()
  from public.caminhao c
 where e.tipo = 'telemetria_sem_dados'
   and e.status = 'aberta'
   and e.caminhao_id = c.id
   and coalesce(c.sem_telemetria, false);
