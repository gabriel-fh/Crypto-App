export type GlobalMarketData = {
  market_cap_change_percentage_24h_usd: number;
};

export type MarketTab = "all" | "gainers" | "losers" | "favorites";

export type MarketSort = "market_cap" | "name" | "price_desc" | "price_asc" | "change_desc" | "change_asc";
