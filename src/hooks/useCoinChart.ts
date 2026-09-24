import { coinChartByIdQuery } from "@/service/queries/coins.queries";
import { useQuery } from "@tanstack/react-query";


export const useCoinChart = (id: string, days: number) => {
  const { data, isLoading, isError, refetch } = useQuery(coinChartByIdQuery(id, days));

  return {
    chart: data,
    isLoading,
    isError,
    refetch,
  }
}