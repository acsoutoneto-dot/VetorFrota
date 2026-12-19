-- Usuários de acesso (item 1): ajusta a conta do acsoutoneto@gmail.com para EQUIPE
-- e cria toninho@transalcool.com.br como CLIENTE gestor da Transalcool, com as senhas
-- pedidas (hash bcrypt via crypt). Idempotente, sem laço com variáveis não declaradas.

-- 1) acsoutoneto@gmail.com já existe em auth.users (confirmado) com linha em usuario_app
--    como cliente da Transalcool. Vira EQUIPE VetorFrota (vê o Console e todas as empresas),
--    sem empresa vinculada, e recebe a senha vetor123.
UPDATE auth.users
SET encrypted_password = crypt('vetor123', gen_salt('bf')),
    email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
    updated_at = NOW()
WHERE email = 'acsoutoneto@gmail.com';

UPDATE public.usuario_app
SET acesso = 'equipe'::public.perfil_acesso,
    perfil = 'equipe_vetorfrota'::public.perfil_usuario_app,
    empresa_id = NULL,
    ativo = true
WHERE email = 'acsoutoneto@gmail.com';

-- 2) toninho@transalcool.com.br: cria em auth.users se não existir, com a senha transalcool123.
--    Token columns como '' (GoTrue exige), phone como NULL (coluna UNIQUE).
INSERT INTO auth.users (
  id, instance_id, aud, role, email,
  encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token,
  phone
)
SELECT
  gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'toninho@transalcool.com.br',
  crypt('transalcool123', gen_salt('bf')), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"name":"Toninho"}'::jsonb,
  NOW(), NOW(),
  '', '', '', '',
  '', '', '', '',
  NULL
WHERE NOT EXISTS (
  SELECT 1 FROM auth.users WHERE email = 'toninho@transalcool.com.br'
);

-- 3) Linha correspondente em usuario_app como CLIENTE da Transalcool (idempotente).
INSERT INTO public.usuario_app (id, email, nome, acesso, perfil, empresa_id, ativo)
SELECT u.id, u.email, 'Toninho', 'cliente'::public.perfil_acesso, 'gestor'::public.perfil_usuario_app,
       (SELECT id FROM public.empresa WHERE nome ILIKE 'Transalcool%' LIMIT 1), true
FROM auth.users u
WHERE u.email = 'toninho@transalcool.com.br'
ON CONFLICT (id) DO UPDATE
SET acesso = 'cliente'::public.perfil_acesso,
    perfil = 'gestor'::public.perfil_usuario_app,
    empresa_id = EXCLUDED.empresa_id,
    ativo = true;

-- 4) Se já houvesse linha com este e-mail apontando para outro id, corrige o papel também.
UPDATE public.usuario_app
SET acesso = 'cliente'::public.perfil_acesso,
    perfil = 'gestor'::public.perfil_usuario_app,
    empresa_id = (SELECT id FROM public.empresa WHERE nome ILIKE 'Transalcool%' LIMIT 1),
    ativo = true
WHERE email = 'toninho@transalcool.com.br';

-- Senha também ajustada caso o usuário já existisse.
UPDATE auth.users
SET encrypted_password = crypt('transalcool123', gen_salt('bf')),
    email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
    updated_at = NOW()
WHERE email = 'toninho@transalcool.com.br';
