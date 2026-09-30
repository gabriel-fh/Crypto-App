import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { alertPricesKey } from "@/service/queries/coins.queries";
import { useIsRefetching } from "./useIsRefetching";

export const useAlertsRefresh = () => {
  const queryClient = useQueryClient();

  const isRefreshing = useIsRefetching({ queryKey: alertPricesKey });

  const refresh = useCallback(() => {
    queryClient.refetchQueries({ queryKey: alertPricesKey });
  }, [queryClient]);

  return { refresh, isRefreshing };
};
