export type GlobalMarketData = {
  market_cap_change_percentage_24h_usd: number;
};

export type MarketTab = "all" | "gainers" | "losers" | "favorites";

/** "default" é a ordem natural da aba: capitalização em Todas, variação em Alta e Baixa. */
export type MarketSort = "default" | "name" | "price_desc" | "price_asc" | "change_desc" | "change_asc";
