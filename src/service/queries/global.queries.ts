import { queryOptions } from "@tanstack/react-query";
import { getGlobalMarket } from "../api/endpoints";

export const globalMarketQuery = queryOptions({
  queryKey: ["global"],
  queryFn: getGlobalMarket,
});
