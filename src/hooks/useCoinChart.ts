import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartDays, ChartPoint, MarketChartResponse } from "@/types/coin";
import { resolveQueryState } from "@/utils/queryState";
import { useQuery } from "@tanstack/react-query";

const toChartPoints = (chart: MarketChartResponse): ChartPoint[] =>
  chart.prices.map(([timestamp, price]) => ({ timestamp, price }));

export const useCoinChart = (id: string, days: ChartDays) => {
  const { data, isPaused, isError, error, refetch, dataUpdatedAt } = useQuery({
    ...coinChartByIdQuery(id, days),
    select: toChartPoints,
  });

  return {
    points: data ?? [],
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    refetch,
    updatedAt: dataUpdatedAt,
  };
};
