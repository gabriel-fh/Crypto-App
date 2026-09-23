import { api, CURRENCY } from "./client";
import type { Coin } from "@/types/coin";
import type { GlobalMarketData } from "@/types/market";


type MarketsOrder = "market_cap_desc" | "market_cap_asc" | "volume_desc" | "volume_asc" | "id_asc" | "id_desc";

type GetCoinsMarketsParams = {
  page?: number;
  perPage?: number;
  order?: MarketsOrder;
  signal?: AbortSignal;
  sparkline?: boolean;
};

type GlobalResponse = { data: GlobalMarketData };

export const getCoinsMarkets = async ({
  page = 1,
  perPage = 250,
  order = "market_cap_desc",
  signal,
  sparkline = false,
}: GetCoinsMarketsParams = {}): Promise<Coin[]> => {
  const response = await api.get<Coin[]>("/coins/markets", {
    params: {
      page,
      order,
      sparkline,
      per_page: perPage,
      vs_currency: CURRENCY,
    },
    signal,
  });
  return response.data;
};

export const getGlobalMarket = async () => {
  const { data } = await api.get<GlobalResponse>("/global");
  return data.data;
};
