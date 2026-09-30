import { coinsMarketsInfiniteQuery, collapseMarketsToFirstPage } from "@/service/queries/coins.queries";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useIsRefetching } from "./useIsRefetching";

export const useMarketsRefresh = () => {
  const queryClient = useQueryClient();

  // Lido do cache, não de estado local: assim o indicador aparece tanto no pull to
  // refresh quanto na revalidação automática de foco.
  const isRefreshing = useIsRefetching({ queryKey: coinsMarketsInfiniteQuery.queryKey });

  const refresh = useCallback(() => {
    // Offline a requisição fica pausada, e descartar páginas aqui deixaria a lista
    // curta sem nada pra repor.
    if (onlineManager.isOnline()) {
      collapseMarketsToFirstPage(queryClient);
    }

    queryClient.refetchQueries({ queryKey: coinsMarketsInfiniteQuery.queryKey });
  }, [queryClient]);

  return { refresh, isRefreshing };
};
