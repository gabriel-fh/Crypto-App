import { coinByIdQuery } from "@/service/queries/coins.queries";
import { useQuery } from "@tanstack/react-query";

export const useCoinById = (id: string) => {
  const { data, isLoading, isError, refetch } = useQuery(coinByIdQuery(id));
  return {
    coin: data,
    isLoading,
    isError,
    refetch,
  };
}