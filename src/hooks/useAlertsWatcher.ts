import { useEffect, useMemo } from "react";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ALERTS_POLL_INTERVAL } from "@/constants/api";
import { simplePricesQuery } from "@/service/queries/coins.queries";
import { useAlerts, useMarkAlertsTriggered, type AlertTrigger } from "@/store/alerts.store";
import type { PriceAlert } from "@/types/alert";
import { formatCurrency } from "@/utils/format";
import { showToast } from "@/utils/toast";

// A variação é medida a partir do preço de criação, e não de um valor absoluto de mercado.
const hasCrossed = (alert: PriceAlert, price: number) =>
  alert.direction === "up"
    ? price >= alert.createdPrice + alert.targetChange
    : price <= alert.createdPrice - alert.targetChange;

// O toast tem um slot só: vários disparos de uma vez viram um aviso que leva à lista.
const notify = (triggered: PriceAlert[]) => {
  const [alert] = triggered;

  if (triggered.length === 1) {
    showToast({
      key: `alert.${alert.id}`,
      icon: alert.direction === "up" ? "trending-up" : "trending-down",
      message: `${alert.coinName} ${alert.direction === "up" ? "subiu" : "caiu"} ${formatCurrency(alert.targetChange)}.`,
      onPress: () => router.push({ pathname: "/coinDetails/[id]", params: { id: alert.coinId } }),
    });
    return;
  }

  showToast({
    key: "alerts.triggered",
    icon: "bell",
    message: `${triggered.length} alertas dispararam.`,
    onPress: () => router.push("/(tabs)/alerts"),
  });
};

export const useAlertsWatcher = () => {
  const alerts = useAlerts();
  const markTriggered = useMarkAlertsTriggered();

  const pending = useMemo(() => alerts.filter((alert) => alert.triggeredAt == null), [alerts]);
  const coinIds = useMemo(() => [...new Set(pending.map((alert) => alert.coinId))], [pending]);

  const { data: prices, dataUpdatedAt } = useQuery({
    ...simplePricesQuery(coinIds),
    refetchInterval: ALERTS_POLL_INTERVAL,
  });

  useEffect(() => {
    if (!prices) return;

    const triggered = pending.filter((alert) => {
      const price = prices[alert.coinId];
      // Uma cotação anterior à criação não diz nada sobre o que aconteceu depois dela.
      if (price == null || dataUpdatedAt < Date.parse(alert.createdAt)) return false;
      return hasCrossed(alert, price);
    });

    if (triggered.length === 0) return;

    const triggers = triggered.map<AlertTrigger>((alert) => ({ id: alert.id, price: prices[alert.coinId] }));
    markTriggered(triggers);
    notify(triggered);
  }, [prices, dataUpdatedAt, pending, markTriggered]);
};
