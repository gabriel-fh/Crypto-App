import { useCoinChart } from "@/hooks/useCoinChart";
import { CURRENCY } from "@/constants/api";
import { CHART_RANGE_DAYS } from "@/constants/chart";
import type { ChartRange, CoinDetailsResponse } from "@/types/coin";

type PriceChange = {
  change: number | null;
  changePercentage: number | null;
  isLoading: boolean;
  updatedAt?: number;
};

const EMPTY_CHANGE: PriceChange = { change: null, changePercentage: null, isLoading: false };

export const usePeriodPriceChange = (
  id: string,
  range: ChartRange,
  coin?: Pick<CoinDetailsResponse, "market_data">,
): PriceChange => {
  const { points, state, updatedAt } = useCoinChart(id, CHART_RANGE_DAYS[range]);

  if (range === "24h") {
    if (!coin) return { ...EMPTY_CHANGE, updatedAt };
    return {
      change: coin.market_data.price_change_24h_in_currency[CURRENCY] ?? null,
      changePercentage: coin.market_data.price_change_percentage_24h,
      isLoading: false,
      updatedAt,
    };
  }

  if (state === "loading") return { ...EMPTY_CHANGE, isLoading: true, updatedAt };

  const startPrice = points[0]?.price;
  const currentPrice = coin?.market_data.current_price[CURRENCY] ?? points.at(-1)?.price;
  if (!startPrice || currentPrice == null) return { ...EMPTY_CHANGE, updatedAt };

  const change = currentPrice - startPrice;
  return { change, changePercentage: (change / startPrice) * 100, isLoading: false, updatedAt };
};
