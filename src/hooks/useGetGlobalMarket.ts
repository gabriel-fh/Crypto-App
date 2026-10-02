import { useQuery } from "@tanstack/react-query";
import { globalMarketQuery } from "@/service/queries/global.queries";
import { useIsRefetching } from "./useIsRefetching";

export const useGlobalMarket = () => {
  const { data, isLoading, isError, refetch, dataUpdatedAt } = useQuery(globalMarketQuery);
  const isRefreshing = useIsRefetching({ queryKey: globalMarketQuery.queryKey });

  return {
    globalMarket: data,
    isLoading,
    isError,
    isRefreshing,
    refetch,
    updatedAt: dataUpdatedAt,
  };
};
