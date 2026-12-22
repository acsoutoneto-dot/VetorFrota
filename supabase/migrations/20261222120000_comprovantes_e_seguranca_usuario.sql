-- 1) Foto do comprovante também em adiantamento e viagem; chave da NF-e na viagem.
alter table public.adiantamento add column if not exists foto_comprovante text;
alter table public.viagem_carga add column if not exists foto_comprovante text;
alter table public.viagem_carga add column if not exists chave_acesso_nfe text;

-- 2) SEGURANÇA: o usuário comum podia alterar a própria linha em usuario_app
--    (inclusive acesso = 'equipe' ou empresa_id) e passar a ver dados de outras
--    empresas. Agora só a equipe VetorFrota altera usuários; leitura não muda
--    (rls_usuario_app_select) e cadastro continua em rls_usuario_app_insert.
drop policy if exists rls_vetorfrota_usuario_app on public.usuario_app;
drop policy if exists rls_usuario_app_update on public.usuario_app;
create policy rls_usuario_app_update on public.usuario_app
  for update using (
    exists (select 1 from public.perfil_do_usuario() p where p.acesso = 'equipe')
  )
  with check (
    exists (select 1 from public.perfil_do_usuario() p where p.acesso = 'equipe')
  );
