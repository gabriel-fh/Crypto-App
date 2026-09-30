import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { StorageKeys, userStateStorage } from "@/service/storage";
import type { PriceAlert } from "@/types/alert";

type NewAlert = Omit<PriceAlert, "id" | "createdAt" | "triggeredAt" | "triggeredPrice">;

/** Disparo detectado pelo observador: o alerta e o preço que cruzou o alvo. */
export type AlertTrigger = { id: string; price: number };

type AlertsState = {
  alerts: PriceAlert[];
  add: (alert: NewAlert) => void;
  markTriggered: (triggers: AlertTrigger[]) => void;
  remove: (id: string) => void;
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
      markTriggered: (triggers) =>
        set(({ alerts }) => {
          const now = new Date().toISOString();
          return {
            alerts: alerts.map((alert) => {
              const trigger = alert.triggeredAt == null ? triggers.find(({ id }) => id === alert.id) : undefined;
              return trigger ? { ...alert, triggeredAt: now, triggeredPrice: trigger.price } : alert;
            }),
          };
        }),
      remove: (id) => set(({ alerts }) => ({ alerts: alerts.filter((alert) => alert.id !== id) })),
    }),
    {
      name: StorageKeys.USER_ALERTS,
      storage: createJSONStorage(() => userStateStorage),
      version: 3,
      // Até a v2 o valor digitado era um preço-alvo; a partir da v3 é uma variação, e os antigos
      // guardam um número que hoje significa outra coisa.
      migrate: (state, version) =>
        version < 3 ? { alerts: [] } : (state as { alerts: PriceAlert[] }),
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

export const useMarkAlertsTriggered = () => useAlertsStore((state) => state.markTriggered);

export const useRemoveAlert = () => useAlertsStore((state) => state.remove);
