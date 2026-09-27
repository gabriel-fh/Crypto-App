import { CHART_RANGES, CHART_RANGE_DAYS } from "@/constants/chart";
import { useIsOnline } from "@/hooks/useIsOnline";
import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartRange } from "@/types/coin";
import { useQueries } from "@tanstack/react-query";

const CHART_DAYS = [...new Set(CHART_RANGES.map((range) => CHART_RANGE_DAYS[range.key]))];

export const useUnavailableChartRanges = (id: string): ChartRange[] => {
  const isOnline = useIsOnline();

  return useQueries({
    queries: CHART_DAYS.map((days) => ({
      ...coinChartByIdQuery(id, days),
      enabled: false,
      notifyOnChangeProps: ["data"] as const,
    })),
    combine: (results) => {
      if (isOnline) return [];

      const missingDays = new Set(CHART_DAYS.filter((days, index) => results[index].data === undefined));

      return CHART_RANGES.filter((range) => missingDays.has(CHART_RANGE_DAYS[range.key])).map((range) => range.key);
    },
  });
};
