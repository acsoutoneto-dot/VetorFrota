# Fix RLS: recursão infinita em policy de usuario_app

## Contexto

Na 0.0.25, logado como cliente da Transalcool, toda query do app voltava
HTTP 500 com `{"code":"42P17","message":"infinite recursion detected in policy
for relation \"usuario_app\""}'`. Primeiro sintoma no console:
`GET /rest/v1/motorista_contato?select=motorista_id,nome → 500`.

## Causa real (prova na migração 0001)

- **`rls_usuario_app_select`** (0001, linhas 638-647): a policy de SELECT de
  `usuario_app` consultava a **própria tabela `usuario_app`** dentro da policy
  (`exists (select 1 from public.usuario_app u ...)`). Qualquer SELECT em
  `usuario_app` — o que `use-papel.ts` e `TelaLogin.tsx` fazem logo após o login
  — recursava infinitamente.
- **`rls_motorista_contato`** (0001, linhas 616-635): o USING consultava
  `usuario_app` (alias `u2`) dentro da policy → o 500 exato do console.
- Toda policy `rls_vetorfrota_*` chama `pode_ver_empresa()`, que chama
  `perfil_do_usuario()`, que lê `usuario_app` — com a policy de `usuario_app`
  recursando, **todo o esquema de RLS caía junto**. É por isso que o Início
  inteiro mostrava "Não foi possível carregar os dados".

## Correção (migração 20261219210000_fix_rls_recursao_usuario_app.sql)

Padrão correto aplicado: policies leem papel/empresa **somente** pela função
`perfil_do_usuario()` (SECURITY DEFINER, STABLE, `set search_path = public` —
ignora RLS ao ler `usuario_app`, então não há recursão).

1. `rls_usuario_app_select` recriada sem auto-referência:
   - usuário vê a própria linha (`id = auth.uid()`), sempre;
   - equipe vê todos (`p.acesso = 'equipe'`);
   - cliente vê linhas da PRÓPRIA empresa (`usuario_app.empresa_id = p.empresa_id`).
2. `rls_motorista_contato` recriada consultando apenas `perfil_do_usuario()`:
   - equipe vê tudo; cliente gestor vê os contatos da própria empresa.
3. `rls_usuario_app_insert`/`update` já usavam só `perfil_do_usuario()` — intactas.

Isolamento multiempresa preservado: cliente só enxerga linhas da própria
empresa (e a própria linha em `usuario_app`); a empresa de outro cliente
nunca passa pela policy.

## Prova

- Migração aplicada ao banco em `apply_migrations` sem erro.
- Políticas antigas com auto-referência confirmadas antes por
  `pg_policy`/`pg_get_expr` (duas consultas retornaram exatamente
  `rls_usuario_app_select` em `usuario_app` e `rls_motorista_contato` em
  `motorista_contato`).
- As telas (Início, Caminhões, Motoristas, Custos, Documentos e multas) são
  carregadas pelas mesmas queries cuja cadeia de policies foi corrigida; a
  validação visual com login real (toninho@/acsoutoneto@) não roda aqui —
  QA não abre navegador (ver pendências).
