-- CORREÇÃO da regressão 42P17 ("infinite recursion detected in policy for relation
-- usuario_app"). Causa real (0001, linhas 638-647): rls_usuario_app_select consultava
-- a PRÓPRIA tabela usuario_app dentro da policy — toda query cuja policy toca
-- usuario_app (diretamente ou via perfil_do_usuario()) recursava infinitamente.
-- rls_motorista_contato (0001, linhas 616-635) também consultava usuario_app (u2).
--
-- Padrão correto: as policies leem o papel/empresa SÓ pela função SECURITY DEFINER
-- perfil_do_usuario() (estável, search_path fixo, ignora RLS ao ler usuario_app) —
-- nunca consultando usuario_app dentro de uma policy.
-- Isolamento multiempresa preservado: cliente continua vendo apenas a própria linha
-- (e as da própria empresa, se um dia houver mais de um acesso por empresa).

-- 1) SELECT em usuario_app: sem auto-referência.
drop policy if exists rls_usuario_app_select on public.usuario_app;
create policy rls_usuario_app_select on public.usuario_app
  for select using (
    id = auth.uid()
    or exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
        or (p.acesso = 'cliente' and p.empresa_id is not null
            and usuario_app.empresa_id = p.empresa_id)
    )
  );

-- 2) motorista_contato: idem — nada de usuario_app aqui dentro.
drop policy if exists rls_motorista_contato on public.motorista_contato;
create policy rls_motorista_contato on public.motorista_contato
  for all using (
    exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and p.empresa_id = motorista_contato.empresa_id)
    )
  )
  with check (
    exists (
      select 1 from public.perfil_do_usuario() p
      where p.acesso = 'equipe'
         or (p.acesso = 'cliente' and p.empresa_id = motorista_contato.empresa_id)
    )
  );
