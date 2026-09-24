import { CURRENCY, MARKETS_PER_PAGE, SPARKLINE_POINTS } from "@/constants/api";
import { api } from "./client";
import type { ChartDays, Coin, CoinDetailsResponse } from "@/types/coin";
import type { GlobalMarketData } from "@/types/market";
import { downsampleEvenly } from "@/utils/downsample";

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
  perPage = MARKETS_PER_PAGE,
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
  return response.data.map((coin) =>
    coin.sparkline_in_7d ? { ...coin, sparkline_in_7d: { price: downsampleEvenly(coin.sparkline_in_7d.price, SPARKLINE_POINTS) } } : coin,
  );
};

export const getGlobalMarket = async () => {
  const { data } = await api.get<GlobalResponse>("/global");
  return data.data;
};

export const getCoinById = async (id: string, signal?: AbortSignal): Promise<CoinDetailsResponse> => {
  const { data } = await api.get<CoinDetailsResponse>(`/coins/${id}`, {
    params: {
      localization: false,
      tickers: false,
      market_data: true,
      community_data: false,
      developer_data: false,
      sparkline: false,
    },
    signal,
  });
  return data;
};

export const getCoinChartById = async (id: string, days: ChartDays, signal?: AbortSignal) => {
  const { data } = await api.get(`/coins/${id}/market_chart`, {
    params: {
      days,
      vs_currency: CURRENCY,
    },
    signal,
  });
  return data;
};