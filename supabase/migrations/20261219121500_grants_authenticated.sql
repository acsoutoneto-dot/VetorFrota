-- Concessão de privilégios para authenticated em todas as tabelas públicas.
-- Causa-raiz do redirecionamento por papel quebrado: as tabelas do schema Fase A
-- não tinham GRANTs para authenticated/anon — com RLS ativo, toda consulta do
-- app voltava VAZIA (zero rows, sem erro), então usuario_app nunca devolvia o
-- campo "acesso" e as duas contas caíam no fallback /painel.
-- RLS continua valendo linha a linha (pode_ver_empresa); o GRANT só libera a
-- porta de entrada — quem lê o quê continua decidido pelas policies.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Sequences (necessary for any INSERT into tables with serial columns)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Default privileges para tabelas criadas no futuro pelo dono postgres
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO authenticated;

-- Funções usadas pelo app via PostgREST precisam ser executáveis
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
