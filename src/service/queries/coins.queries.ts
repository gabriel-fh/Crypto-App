import { useInfiniteQuery } from "@tanstack/react-query";
import { getCoinsMarkets } from "../api/endpoints";

export function useCoinsMarkets() {
  return useInfiniteQuery({
    queryKey: ["coins", "markets"],
    queryFn: ({ pageParam }) => getCoinsMarkets(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => (lastPage.length > 0 ? allPages.length + 1 : undefined),
  });
}
