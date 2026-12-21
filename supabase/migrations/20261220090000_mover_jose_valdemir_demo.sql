-- Item 2 do cartão de limpeza: mover o motorista José Valdemir de Lima (M02,
-- inativo) da empresa Transalcool para a empresa DEMONSTRAÇÃO.
--
-- O código M02 já existe na DEMONSTRAÇÃO (índice único motorista_empresa_id_codigo_key),
-- então o motorista é RENUMERADO para M43 (primeiro código livre lá). O código antigo
-- M02 fica livre na Transalcool para reuso futuro; nada é apagado.

DO $$
DECLARE
  emp_transalcool uuid := '11111111-1111-1111-1111-111111111111';
  emp_demo        uuid := '22222222-2222-2222-2222-222222222222';
  mot uuid;
  cod_novo text;
  n integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.empresa WHERE id = emp_transalcool AND nome ILIKE 'Transalcool%')
     OR NOT EXISTS (SELECT 1 FROM public.empresa WHERE id = emp_demo AND nome ILIKE 'DEMONSTRAÇÃO%') THEN
    RAISE EXCEPTION 'Empresas esperadas não encontradas — conferir ids antes de migrar';
  END IF;

  -- Localiza o motorista pelo contato (nome + telefone demo conhecidos) na Transalcool
  SELECT m.id INTO mot
  FROM public.motorista m
  JOIN public.motorista_contato c ON c.motorista_id = m.id
  WHERE m.empresa_id = emp_transalcool
    AND m.codigo = 'M02'
    AND m.ativo = false
    AND c.nome = 'José Valdemir de Lima'
  LIMIT 1;

  IF mot IS NULL THEN
    RAISE NOTICE 'José Valdemir (M02, inativo) não está mais na Transalcool — nada a fazer';
    RETURN;
  END IF;

  -- Primeiro código livre na DEMONSTRAÇÃO (evita colisão no índice único)
  SELECT max(sub.codigo_num) + 1 INTO n
  FROM (
    SELECT regexp_replace(codigo, '\D', '', 'g')::int AS codigo_num
    FROM public.motorista
    WHERE empresa_id = emp_demo AND codigo ~ '^\d+$|^\D*\d+$'
  ) sub;
  IF n IS NULL THEN n := 1; END IF;
  cod_novo := 'M' || lpad(n::text, 2, '0');

  UPDATE public.motorista
     SET empresa_id = emp_demo,
         codigo = cod_novo,
         ativo = false,
         atualizado_em = now()
   WHERE id = mot
   RETURNING id, empresa_id, codigo;

  UPDATE public.motorista_contato
     SET empresa_id = emp_demo
   WHERE motorista_id = mot
   RETURNING motorista_id, empresa_id, nome;

  RAISE NOTICE 'José Valdemir movido para DEMONSTRAÇÃO com código %', cod_novo;
END $$;
