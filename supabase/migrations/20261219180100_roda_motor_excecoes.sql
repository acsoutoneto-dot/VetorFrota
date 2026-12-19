-- Roda o motor de exceções uma vez (documento + multa). O motor é on-demand:
-- sem gatilho automático — as funções inserem em excecao e devolvem as linhas.
-- Rodar aqui garante que a exceção do documento de teste já exista na fila
-- (o Console e o Painel leem a fila, não recalculam).
select public.avaliar_excecoes();
