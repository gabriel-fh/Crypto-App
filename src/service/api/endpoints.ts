import { CURRENCY, MARKETS_PER_PAGE } from "@/constants/api";
import type {
  ChartDays,
  ChartSeries,
  Coin,
  CoinDetailsResponse,
  CoinMarketsResponse,
  CoinSearchResponse,
  MarketChartResponse,
  SimplePriceResponse,
} from "@/types/coin";
import type { GlobalMarketData } from "@/types/market";
import { toSparklineShape } from "@/utils/sparkline";
import { api } from "./client";
import { ApiError } from "./errors";

type MarketsOrder = "market_cap_desc" | "market_cap_asc" | "volume_desc" | "volume_asc" | "id_asc" | "id_desc";

type GetCoinsMarketsParams = {
  page?: number;
  perPage?: number;
  order?: MarketsOrder;
  signal?: AbortSignal;
  sparkline?: boolean;
  ids?: string[];
};

type GlobalResponse = { data: GlobalMarketData };

const toCoin = (coin: CoinMarketsResponse): Coin => ({
  id: coin.id,
  symbol: coin.symbol,
  name: coin.name,
  image: coin.image,
  current_price: coin.current_price,
  market_cap_rank: coin.market_cap_rank,
  price_change_percentage_24h: coin.price_change_percentage_24h,
  sparkline: coin.sparkline_in_7d ? toSparklineShape(coin.sparkline_in_7d.price) : undefined,
});

export const getCoinsMarkets = async ({
  page = 1,
  perPage = MARKETS_PER_PAGE,
  order = "market_cap_desc",
  signal,
  sparkline = false,
  ids,
}: GetCoinsMarketsParams = {}): Promise<Coin[]> => {
  const response = await api.get<CoinMarketsResponse[]>("/coins/markets", {
    params: {
      page,
      order,
      sparkline,
      per_page: perPage,
      vs_currency: CURRENCY,
      ...(ids?.length ? { ids: ids.join(",") } : {}),
    },
    signal,
  });
  return response.data.map(toCoin);
};

// A /search devolve id, nome e rank, mas nenhum preço, o que sai daqui são os ids
// para hidratar na /coins/markets. Moeda sem market_cap_rank não tem mercado listado
// e voltaria de lá sem preço.
export const searchCoinIds = async (query: string, signal?: AbortSignal): Promise<string[]> => {
  const { data } = await api.get<CoinSearchResponse>("/search", { params: { query }, signal });

  return data.coins.filter((coin) => coin.market_cap_rank != null).map((coin) => coin.id);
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

// A resposta traz market_caps e total_volumes do mesmo tamanho de prices, e nada no app lê os
// dois. Descartar aqui tira dois terços do que vai para o cache persistido de cada gráfico.
export const getCoinChartById = async (id: string, days: ChartDays, signal?: AbortSignal): Promise<ChartSeries> => {
  const { data } = await api.get<MarketChartResponse>(`/coins/${id}/market_chart`, {
    params: {
      days,
      vs_currency: CURRENCY,
    },
    signal,
  });
  return { prices: data.prices };
};

export const getSimplePrices = async (ids: string[], signal?: AbortSignal): Promise<Record<string, number>> => {
  const { data } = await api.get<SimplePriceResponse>("/simple/price", {
    params: {
      ids: ids.join(","),
      vs_currencies: CURRENCY,
    },
    signal,
  });

  return Object.fromEntries(
    Object.entries(data).flatMap(([id, prices]) => {
      const price = prices[CURRENCY];
      return price == null ? [] : [[id, price] as const];
    }),
  );
};

export const getSimplePrice = async (id: string, signal?: AbortSignal): Promise<number> => {
  const price = (await getSimplePrices([id], signal))[id];
  if (price == null) throw new ApiError("not-found");

  return price;
};
