import { api, CURRENCY } from "./client";
import type { Coin } from "@/types/coin";

export const getCoinsMarkets = async (page: number) => {
  const response = await api.get<Coin[]>("/coins/markets", {
    params: {
      page,
      order: "market_cap_desc",
      per_page: 250,
      price_change_percentage: "1h,24h,7d",
      vs_currency: CURRENCY,
    },
  });
  return response.data;
};
