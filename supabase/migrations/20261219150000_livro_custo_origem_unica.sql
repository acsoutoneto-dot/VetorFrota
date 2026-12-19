-- Idempotência da conferência: uma única linha do livro_custo por lançamento de origem.
-- A conferência grava no livro (origem → lancamento_origem_tipo/lancamento_origem_id);
-- conferir de novo NÃO duplica. Índice único parcial: só vale para linha ativa,
-- cancelar e reconferir continua permitido.

CREATE UNIQUE INDEX IF NOT EXISTS idx_livro_custo_origem_unica
  ON public.livro_custo (lancamento_origem_tipo, lancamento_origem_id)
  WHERE lancamento_origem_tipo IS NOT NULL
    AND lancamento_origem_id IS NOT NULL
    AND situacao <> 'cancelado';
