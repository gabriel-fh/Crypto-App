import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { StorageKeys, userStateStorage } from "@/service/storage";
import type { PriceAlert } from "@/types/alert";

type NewAlert = Omit<PriceAlert, "id" | "createdAt" | "triggeredAt" | "triggeredPrice">;

type AlertsState = {
  alerts: PriceAlert[];
  add: (alert: NewAlert) => void;
};

// Sem lib de uuid no projeto: o timestamp resolve a ordem e o sufixo evita colisão no mesmo ms.
const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const useAlertsStore = create<AlertsState>()(
  persist(
    (set) => ({
      alerts: [],
      add: (alert) =>
        set(({ alerts }) => ({
          alerts: [{ ...alert, id: createId(), createdAt: new Date().toISOString() }, ...alerts],
        })),
    }),
    {
      name: StorageKeys.USER_ALERTS,
      storage: createJSONStorage(() => userStateStorage),
      version: 2,
      // v1 não guardava `createdPrice`, sem o qual a variação até o disparo não pode ser medida.
      migrate: (state, version) =>
        version < 2 ? { alerts: [] } : (state as { alerts: PriceAlert[] }),
      partialize: ({ alerts }) => ({ alerts }),
    },
  ),
);

export const useAlerts = () => useAlertsStore((state) => state.alerts);

// Filtra fora do seletor: um array novo a cada chamada faria o zustand renderizar em loop.
export const useCoinAlerts = (coinId: string) => {
  const alerts = useAlerts();
  return useMemo(() => alerts.filter((alert) => alert.coinId === coinId), [alerts, coinId]);
};

export const useAddAlert = () => useAlertsStore((state) => state.add);
