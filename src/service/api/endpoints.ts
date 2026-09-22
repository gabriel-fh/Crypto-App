import { api, CURRENCY } from "./client";
import type { Coin } from "@/types/coin";

type GetCoinsMarketsParams = {
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
};

export const getCoinsMarkets = async ({ page = 1, perPage = 250, signal }: GetCoinsMarketsParams): Promise<Coin[]> => {
  const response = await api.get<Coin[]>("/coins/markets", {
    params: {
      page,
      per_page: perPage,
      vs_currency: CURRENCY,
      order: "market_cap_desc",
      price_change_percentage: "1h,24h,7d",
    },
    signal,
  });
  return response.data;
};
