import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ALERTS_POLL_INTERVAL } from "@/constants/api";
import { simplePricesQuery } from "@/service/queries/coins.queries";
import { useAlerts, useMarkAlertsTriggered, type AlertTrigger } from "@/store/alerts.store";
import type { PriceAlert } from "@/types/alert";

const hasCrossed = (alert: PriceAlert, price: number) =>
  alert.direction === "up" ? price >= alert.targetPrice : price <= alert.targetPrice;

/**
 * Observa o preço das moedas com alerta pendente e marca os que cruzaram o alvo.
 * Só roda com o app aberto: uma requisição para todas as moedas, e nenhuma quando não há pendentes.
 */
export const useAlertsWatcher = () => {
  const alerts = useAlerts();
  const markTriggered = useMarkAlertsTriggered();

  const pending = useMemo(() => alerts.filter((alert) => alert.triggeredAt == null), [alerts]);
  const coinIds = useMemo(() => [...new Set(pending.map((alert) => alert.coinId))], [pending]);

  const { data: prices } = useQuery({
    ...simplePricesQuery(coinIds),
    refetchInterval: ALERTS_POLL_INTERVAL,
  });

  useEffect(() => {
    if (!prices) return;

    const triggers = pending.flatMap<AlertTrigger>((alert) => {
      const price = prices[alert.coinId];
      return price != null && hasCrossed(alert, price) ? [{ id: alert.id, price }] : [];
    });

    if (triggers.length > 0) markTriggered(triggers);
  }, [prices, pending, markTriggered]);
};
