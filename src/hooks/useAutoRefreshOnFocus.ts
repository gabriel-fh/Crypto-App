import { useIsFocused } from "expo-router";
import { useEffect, useRef } from "react";
import { QUERY_STALE_TIME } from "@/service/query-client";

type AutoRefreshOnFocus = {
  refresh: () => void;
  updatedAt: number | undefined;
  isRefreshing: boolean;
};

export const useAutoRefreshOnFocus = ({ refresh, updatedAt, isRefreshing }: AutoRefreshOnFocus) => {
  const isFocused = useIsFocused();
  const hasRefreshed = useRef(false);

  useEffect(() => {
    if (!isFocused) {
      hasRefreshed.current = false;
      return;
    }

    // Sem updatedAt ainda é a primeira carga, que tem o seu próprio indicador.
    if (hasRefreshed.current || isRefreshing || !updatedAt) return;
    if (Date.now() - updatedAt < QUERY_STALE_TIME) return;

    hasRefreshed.current = true;
    refresh();
  }, [isFocused, isRefreshing, updatedAt, refresh]);
};
