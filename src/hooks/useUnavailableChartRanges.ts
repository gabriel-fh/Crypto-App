import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CHART_RANGES, CHART_RANGE_DAYS } from "@/constants/chart";
import { useIsOnline } from "@/hooks/useIsOnline";
import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartDays, ChartRange } from "@/types/coin";

const NO_RANGES: ChartRange[] = [];

// Ler o cache direto, e não por observers, é seguro porque isso só importa no modo offline onde
// as requisições ficam pausadas, por isso nenhum período novo entra no cache enquanto
// a tela está aberta. Quando a conexão voltar, passa por `isOnline` e recalcula
export const useUnavailableChartRanges = (id: string, compareId?: string): ChartRange[] => {
  const isOnline = useIsOnline();
  const queryClient = useQueryClient();

  return useMemo(() => {
    if (isOnline) return NO_RANGES;

    const ids = compareId ? [id, compareId] : [id];
    const hasCache = (days: ChartDays) =>
      ids.every((coinId) => queryClient.getQueryState(coinChartByIdQuery(coinId, days).queryKey)?.data !== undefined);

    return CHART_RANGES.filter((range) => !hasCache(CHART_RANGE_DAYS[range.key])).map((range) => range.key);
  }, [isOnline, id, compareId, queryClient]);
};
