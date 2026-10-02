import { useEffect, useRef } from "react";
import { useIsFocused } from "expo-router";

type AutoRefreshOnFocus = {
  refresh: () => void;
  updatedAt: number | undefined;
  isRefreshing: boolean;
  staleAfter: number;
};

export const useAutoRefreshOnFocus = ({ refresh, updatedAt, isRefreshing, staleAfter }: AutoRefreshOnFocus) => {
  const isFocused = useIsFocused();
  const hasRefreshed = useRef(false);

  useEffect(() => {
    if (!isFocused) {
      hasRefreshed.current = false;
      return;
    }

    if (hasRefreshed.current || isRefreshing || !updatedAt) return;
    if (Date.now() - updatedAt < staleAfter) return;

    hasRefreshed.current = true;
    refresh();
  }, [isFocused, isRefreshing, updatedAt, refresh, staleAfter]);
};
