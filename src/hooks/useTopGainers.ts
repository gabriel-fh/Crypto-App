import { coinsMarketsQuery } from "@/service/queries/coins.queries";
import { useQuery } from "@tanstack/react-query";

export function useTopGainers() {
  return useQuery({
    ...coinsMarketsQuery,
    select: (coins) =>
      coins
        .filter((c) => c.price_change_percentage_24h != null)
        .sort((a, b) => b.price_change_percentage_24h! - a.price_change_percentage_24h!)
        .slice(0, 10),
  });
}
