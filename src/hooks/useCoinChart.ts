import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { CHART_RANGE_DAYS, CHART_RANGE_WINDOW_MS } from "@/constants/chart";
import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartPoint, ChartRange, MarketChartResponse } from "@/types/coin";
import { resolveQueryState } from "@/utils/queryState";

const toChartPoints = (chart: MarketChartResponse): ChartPoint[] =>
  chart.prices.map(([timestamp, price]) => ({ timestamp, price }));

export const useCoinChart = (id: string, range: ChartRange) => {
  const windowMs = CHART_RANGE_WINDOW_MS[range];

  const select = useCallback(
    (chart: MarketChartResponse) => {
      const points = toChartPoints(chart);
      if (windowMs == null) return points;

      // A janela conta do ultimo ponto, e nao de agora, a resposta pode vir do cache
      // com minutos de atraso, e contar de agora devolveria menos de uma hora.
      const end = points.at(-1)?.timestamp;
      return end == null ? points : points.filter((point) => point.timestamp >= end - windowMs);
    },
    [windowMs],
  );

  const { data, isPaused, isError, error, refetch, dataUpdatedAt } = useQuery({
    ...coinChartByIdQuery(id, CHART_RANGE_DAYS[range]),
    select,
  });

  return {
    points: data ?? [],
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    refetch,
    updatedAt: dataUpdatedAt,
  };
};
