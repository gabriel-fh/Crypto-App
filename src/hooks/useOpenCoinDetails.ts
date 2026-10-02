import { useCallback } from "react";
import { useRouter } from "expo-router";
import type { Coin } from "@/types/coin";

export const useOpenCoinDetails = () => {
  const router = useRouter();

  return useCallback(
    (coin: Coin) => {
      router.push({ pathname: "/coinDetails/[id]", params: { id: coin.id } });
    },
    [router],
  );
};
