/** Moeda da lista, já reduzida ao que as telas usam. */
export type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap_rank: number | null;
  price_change_percentage_24h: number | null;
  /**
   * Forma do gráfico de 7d, normalizada em inteiros de 0 a `SPARKLINE_SCALE`.
   * Não é preço: o card só desenha o traçado, e o valor absoluto foi descartado
   * para encolher o cache persistido.
   */
  sparkline?: number[];
};

/**
 * Resposta crua de /coins/markets: o mesmo `Coin`, com o sparkline no formato que a
 * API envia. A resposta traz outros 19 campos que o app não usa e não declara aqui.
 */
export type CoinMarketsResponse = Omit<Coin, "sparkline"> & {
  sparkline_in_7d?: { price: number[] };
};

/** Resposta crua de /simple/price: `{ bitcoin: { brl: 123 } }`. */
export type SimplePriceResponse = Record<string, Record<string, number>>;

/** Mapa de valores por moeda (`brl`, `usd`, ...) que a API usa em /coins/{id}. */
type CurrencyMap = Record<string, number>;

/** Resposta crua de /coins/{id}, achatada em `CoinDetails` na camada de endpoints. */
export type CoinDetailsResponse = {
  id: string;
  symbol: string;
  name: string;
  market_cap_rank: number | null;
  image: { thumb: string; small: string; large: string };
  description: Record<string, string>;
  categories: string[];
  links: {
    homepage: string[];
    blockchain_site: string[];
    subreddit_url: string | null;
    twitter_screen_name: string | null;
  };
  last_updated: string;
  market_data: {
    current_price: CurrencyMap;
    price_change_24h_in_currency: CurrencyMap;
    price_change_percentage_24h: number | null;
    price_change_percentage_7d: number | null;
    price_change_percentage_30d: number | null;
    price_change_percentage_1y: number | null;
    market_cap: CurrencyMap;
    total_volume: CurrencyMap;
    high_24h: CurrencyMap;
    low_24h: CurrencyMap;
    circulating_supply: number | null;
    total_supply: number | null;
    max_supply: number | null;
    ath: CurrencyMap;
    ath_change_percentage: CurrencyMap;
    ath_date: Record<string, string>;
    atl: CurrencyMap;
    atl_change_percentage: CurrencyMap;
    atl_date: Record<string, string>;
  };
};

/**
 * Moeda da tela de detalhe (/coins/{id}). Estende `Coin` para reaproveitar os
 * componentes da lista: os campos herdados já vêm resolvidos em `CURRENCY`.
 */
export type CoinDetails = Coin & {
  price_change_24h: number | null;
  high_24h: number | null;
  low_24h: number | null;
  market_cap: number | null;
  total_volume: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;
  description: string;
  categories: string[];
  homepage: string | null;
  price_change_percentage_7d: number | null;
  price_change_percentage_30d: number | null;
  price_change_percentage_1y: number | null;
  ath: number | null;
  ath_change_percentage: number | null;
  ath_date: string | null;
  atl: number | null;
  atl_change_percentage: number | null;
  atl_date: string | null;
  last_updated: string;
};

/** Períodos do seletor do gráfico. */
export type ChartRange = "1h" | "24h" | "7d" | "30d" | "180d" | "1y" | "max";

/** Valor aceito pelo parâmetro `days` de /coins/{id}/market_chart. */
export type ChartDays = number | "max";

/** Resposta crua de /coins/{id}/market_chart: tuplas [timestampMs, valor]. */
export type MarketChartResponse = {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
};

/** Ponto do gráfico já normalizado. */
export type ChartPoint = {
  timestamp: number;
  price: number;
};

/** Resposta crua de /search. A API devolve exchanges e NFTs junto; só `coins` interessa. */
export type CoinSearchResponse = {
  coins: {
    id: string;
    name: string;
    symbol: string;
    market_cap_rank: number | null;
    thumb: string;
  }[];
};
