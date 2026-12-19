-- Campo de sulco do pneu (item 2): profundidade da banda de rodagem em mm,
-- opcional. É o dado que no futuro dispara alerta de troca.
ALTER TABLE public.pneu
  ADD COLUMN IF NOT EXISTS sulco_mm numeric;
