-- Migração 0006 — Usuários e papéis (gestor cliente + equipe VetorFrota)
-- Cria as contas de autenticação e os vínculos em usuario_app.
-- Nada toca na empresa DEMONSTRAÇÃO (congelada).

-- 1) Gestor do cliente: acsoutoneto@gmail.com → Transalcool
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token,
  email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000',
  'a1000000-0000-4000-8000-000000000001',
  'authenticated', 'authenticated',
  lower('acsoutoneto@gmail.com'),
  crypt('Transalcool@2026', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nome":"A. C. Souto Neto"}'::jsonb,
  now(), now(), '', '', '', ''
where not exists (
  select 1 from auth.users where lower(email) = lower('acsoutoneto@gmail.com')
);

insert into public.usuario_app (id, email, nome, acesso, perfil, empresa_id, ativo)
select u.id, lower(u.email), coalesce(u.raw_user_meta_data->>'nome', 'A. C. Souto Neto'),
       'cliente'::public.perfil_acesso, 'gestor'::public.perfil_usuario_app,
       (select id from public.empresa where nome like 'Transalcool%' limit 1), true
from auth.users u
where lower(u.email) = lower('acsoutoneto@gmail.com')
on conflict (id) do nothing;

-- 2) Equipe VetorFrota: conta de teste clara, acesso ao Console (vê todas as empresas)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token,
  email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000',
  'a1000000-0000-4000-8000-000000000002',
  'authenticated', 'authenticated',
  lower('equipe@vetorfrota.com.br'),
  crypt('VetorFrota@2026', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nome":"Equipe VetorFrota (teste)"}'::jsonb,
  now(), now(), '', '', '', ''
where not exists (
  select 1 from auth.users where lower(email) = lower('equipe@vetorfrota.com.br')
);

insert into public.usuario_app (id, email, nome, acesso, perfil, empresa_id, ativo)
select u.id, lower(u.email), coalesce(u.raw_user_meta_data->>'nome', 'Equipe VetorFrota (teste)'),
       'equipe'::public.perfil_acesso, 'equipe_vetorfrota'::public.perfil_usuario_app,
       null, true
from auth.users u
where lower(u.email) = lower('equipe@vetorfrota.com.br')
on conflict (id) do nothing;
