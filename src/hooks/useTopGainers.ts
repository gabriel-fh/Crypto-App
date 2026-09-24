import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import { useInfiniteQuery } from "@tanstack/react-query";

export function useTopGainers() {
  return useInfiniteQuery({
    ...coinsMarketsInfiniteQuery,
    select: (data) =>
      data.pages[0]
        .filter((c) => c.price_change_percentage_24h != null)
        .sort((a, b) => b.price_change_percentage_24h! - a.price_change_percentage_24h!)
        .slice(0, 10),
  });
}
