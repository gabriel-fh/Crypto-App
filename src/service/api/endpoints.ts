import { api, CURRENCY } from "./client";
import type { ChartDays, Coin, CoinDetailsResponse } from "@/types/coin";
import type { GlobalMarketData } from "@/types/market";

export const MARKETS_PER_PAGE = 250;

/** Pontos mantidos do sparkline de 7d. A API envia 168 (1/hora); o gráfico tem 60px de largura. */
const SPARKLINE_POINTS = 56;

type MarketsOrder = "market_cap_desc" | "market_cap_asc" | "volume_desc" | "volume_asc" | "id_asc" | "id_desc";

type GetCoinsMarketsParams = {
  page?: number;
  perPage?: number;
  order?: MarketsOrder;
  signal?: AbortSignal;
  sparkline?: boolean;
};

type GlobalResponse = { data: GlobalMarketData };

const downsample = (prices: number[]) => {
  if (prices.length <= SPARKLINE_POINTS) return prices;
  const stride = prices.length / SPARKLINE_POINTS;
  const out: number[] = [];
  for (let i = 0; i < SPARKLINE_POINTS; i++) out.push(prices[Math.floor(i * stride)]);
  out.push(prices[prices.length - 1]);
  return out;
};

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
    coin.sparkline_in_7d ? { ...coin, sparkline_in_7d: { price: downsample(coin.sparkline_in_7d.price) } } : coin,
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