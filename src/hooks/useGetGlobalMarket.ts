import { useQuery } from "@tanstack/react-query";
import { globalMarketQuery } from "@/service/queries/global.queries";

export const useGlobalMarket = () => {
  const { data, isLoading, isError, refetch, dataUpdatedAt } = useQuery(globalMarketQuery);
  return {
    globalMarket: data,
    isLoading,
    isError,
    refetch,
    updatedAt: dataUpdatedAt,
  };
}
