import { CHART_RANGES, CHART_RANGE_DAYS } from "@/constants/chart";
import { useIsOnline } from "@/hooks/useIsOnline";
import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartRange } from "@/types/coin";
import { useQueries } from "@tanstack/react-query";

export const useUnavailableChartRanges = (id: string): ChartRange[] => {
  const isOnline = useIsOnline();

  return useQueries({
    queries: CHART_RANGES.map((range) => ({
      ...coinChartByIdQuery(id, CHART_RANGE_DAYS[range.key]),
      enabled: false,
      notifyOnChangeProps: ["data"] as const,
    })),
    combine: (results) =>
      isOnline ? [] : CHART_RANGES.filter((range, index) => results[index].data === undefined).map((range) => range.key),
  });
};
