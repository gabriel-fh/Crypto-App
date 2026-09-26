export const BASE_URL = "https://api.coingecko.com/api/v3";

export const CURRENCY = "brl";

export const MARKETS_PER_PAGE = 250;

/** Pontos mantidos do sparkline de 7d. A API envia 168 (1/hora); o gráfico tem 60px de largura. */
export const SPARKLINE_POINTS = 56;

/** Topo da escala do sparkline persistido */
export const SPARKLINE_SCALE = 1000;
