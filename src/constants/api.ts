export const BASE_URL = "https://api.coingecko.com/api/v3";

export const CURRENCY = "brl";

export const MARKETS_PER_PAGE = 250;

// Cotação ao vivo do conversor. 2 req/min por moeda, bem abaixo do limite da chave demo.
export const PRICE_POLL_INTERVAL = 30_000;

// Alertas não precisam do mesmo ritmo do conversor: ninguém está olhando o número mudar.
export const ALERTS_POLL_INTERVAL = 60_000 * 2;

/** Pontos mantidos do sparkline de 7d. A API envia 168 (1/hora); o gráfico tem 60px de largura. */
export const SPARKLINE_POINTS = 56;

/** Topo da escala do sparkline persistido */
export const SPARKLINE_SCALE = 1000;
