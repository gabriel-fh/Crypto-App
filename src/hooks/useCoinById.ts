import { useQuery } from "@tanstack/react-query";
import { coinByIdQuery } from "@/service/queries/coins.queries";
import { resolveQueryState } from "@/utils/queryState";

export const useCoinById = (id: string) => {
  const { data, isPaused, isError, error, refetch, dataUpdatedAt } = useQuery(coinByIdQuery(id));

  return {
    coin: data,
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    refetch,
    updatedAt: dataUpdatedAt,
  };
};
