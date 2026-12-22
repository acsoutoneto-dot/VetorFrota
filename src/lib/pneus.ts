// Posições de pneu usadas tanto no cadastro (Pneus.tsx) quanto no lançamento de
// movimentação dentro do período (PeriodoDetalhe.tsx) — um só lugar para não
// desalinhar as duas telas. "Eixo 1" é sempre o dianteiro/direcional do cavalo
// mecânico, "Eixo 2" o de tração (ou o segundo, se o cavalo tiver truck). A posição
// dentro do semirreboque não precisa dizer qual dos dois é (1 ou 2): isso já fica
// registrado pela placa do veículo escolhida no mesmo lançamento.
export const POSICOES_PNEU = [
  'Eixo 1 — esquerda',
  'Eixo 1 — direita',
  'Eixo 2 — esquerda externa',
  'Eixo 2 — esquerda interna',
  'Eixo 2 — direita interna',
  'Eixo 2 — direita externa',
  'Eixo 3 — esquerda externa',
  'Eixo 3 — esquerda interna',
  'Eixo 3 — direita interna',
  'Eixo 3 — direita externa',
  'Eixo 4 — esquerda externa',
  'Eixo 4 — esquerda interna',
  'Eixo 4 — direita interna',
  'Eixo 4 — direita externa',
  'Semirreboque — esquerda',
  'Semirreboque — direita',
  'Estepe',
] as const
