import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartDays, ChartPoint, MarketChartResponse } from "@/types/coin";
import { useQuery } from "@tanstack/react-query";

const toChartPoints = (chart: MarketChartResponse): ChartPoint[] =>
  chart.prices.map(([timestamp, price]) => ({ timestamp, price }));

export const useCoinChart = (id: string, days: ChartDays) => {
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
