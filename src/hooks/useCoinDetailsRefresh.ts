import { coinByIdQuery, coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartDays } from "@/types/coin";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useIsRefetching } from "./useIsRefetching";

export const useCoinDetailsRefresh = (id: string, days: ChartDays) => {
  const queryClient = useQueryClient();

  const isRefreshingCoin = useIsRefetching({ queryKey: coinByIdQuery(id).queryKey });
  const isRefreshingChart = useIsRefetching({ queryKey: coinChartByIdQuery(id, days).queryKey });

  const refresh = useCallback(() => {
    [coinByIdQuery(id).queryKey, coinChartByIdQuery(id, days).queryKey].forEach((queryKey) => {
      queryClient.refetchQueries({ queryKey });
    });
  }, [queryClient, id, days]);

  return { refresh, isRefreshing: isRefreshingCoin || isRefreshingChart };
};
