export type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap_rank: number | null;
  price_change_percentage_24h: number | null;
  sparkline_in_7d?: { price: number[] };
  market_cap: number | null;
  total_volume: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;
  high_24h: number | null;
  low_24h: number | null;
  price_change_24h: number | null;
};
