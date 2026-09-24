import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartPoint, MarketChartResponse } from "@/types/coin";
import { useQuery } from "@tanstack/react-query";

const toChartPoints = (chart: MarketChartResponse): ChartPoint[] =>
  chart.prices.map(([timestamp, price]) => ({ timestamp, price }));

export const useCoinChart = (id: string, days: number) => {
  const { data, isLoading, isError, refetch } = useQuery({
    ...coinChartByIdQuery(id, days),
    select: toChartPoints,
  });

  return {
    points: data ?? [],
    isLoading,
    isError,
    refetch,
  }
}
