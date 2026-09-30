export const BASE_URL = "https://api.coingecko.com/api/v3";

export const CURRENCY = "brl";

export const MARKETS_PER_PAGE = 250;

// Por quanto tempo um dado serve sem revalidar. Navegar entre as telas dentro dessa
// janela não gasta cota; voltar do background é o caso que ignora ela (ver query-client).
export const DATA_STALE_TIME = 2 * 60_000;

// A lista de 250 é a requisição mais cara do app e atende Home e Mercado ao mesmo
// tempo, então é a que menos se repete: trocar entre as duas abas não deve refazê-la.
export const MARKETS_STALE_TIME = 4 * 60_000;

// Cotação ao vivo do conversor. 2 req/min por moeda, bem abaixo do limite da chave demo
export const PRICE_POLL_INTERVAL = 30_000;

// Alertas não precisam do mesmo ritmo do conversor: ninguém está olhando o número mudar
export const ALERTS_POLL_INTERVAL = 60_000 * 2;

/** Pontos mantidos do sparkline de 7d. A API envia 168 (1/hora); o gráfico tem 60px de largura. */
export const SPARKLINE_POINTS = 56;

/** Topo da escala do sparkline persistido */
export const SPARKLINE_SCALE = 1000;

// A busca remota só sai depois que a digitação para, e a partir de duas letras:
// uma requisição por tecla estouraria a cota em qualquer termo mais longo.
export const SEARCH_DEBOUNCE = 400;

export const MIN_SEARCH_TERM_LENGTH = 2;
