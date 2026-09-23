import { queryOptions } from "@tanstack/react-query";
import { getCoinsMarkets } from "../api/endpoints";

export const coinsMarketsQuery = queryOptions({
  queryKey: ["coins", "markets", "top-250"],
  queryFn: ({ signal }) => getCoinsMarkets({ page: 1, perPage: 250, signal, sparkline: true }),
});