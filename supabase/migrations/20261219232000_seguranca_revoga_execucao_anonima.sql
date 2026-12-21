-- Funções de gatilho não devem ser chamadas pela API
revoke execute on function public.vf_lancamento_para_livro() from public, anon, authenticated;
revoke execute on function public.vf_periodo_diarias_livro() from public, anon, authenticated;
revoke execute on function public.vf_periodo_regras() from public, anon, authenticated;
revoke execute on function public.vf_lancamento_periodo_valido() from public, anon, authenticated;
revoke execute on function public.vf_periodo_mensagens_claras() from public, anon, authenticated;
-- Quem não fez login não executa nenhuma função interna
revoke execute on function public.avaliar_excecoes() from anon;
revoke execute on function public.motor_excecoes_abastecimento() from anon;
revoke execute on function public.motor_excecoes_consumo() from anon;
revoke execute on function public.motor_excecoes_documentos() from anon;
revoke execute on function public.motor_excecoes_marcha_lenta() from anon;
revoke execute on function public.motor_excecoes_multas() from anon;
revoke execute on function public.motor_excecoes_telemetria_sem_dados() from anon;
revoke execute on function public.periodo_conjunto_disponivel() from anon;
revoke execute on function public.rls_auto_enable() from anon, authenticated;
revoke execute on function public.acerto_periodo(uuid) from anon;
