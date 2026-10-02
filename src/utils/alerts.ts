import type { PriceAlert } from "@/types/alert";
import { formatDayLabel } from "@/utils/format";

export type AlertDay = {
  label: string;
  alerts: PriceAlert[];
};

// Um alerta disparado se organiza pela data do disparo; um pendente, pela data em que foi criado.
export const alertDate = (alert: PriceAlert) => alert.triggeredAt ?? alert.createdAt;

// Mais recentes primeiro, agrupados por esse dia.
export const groupByDay = (alerts: PriceAlert[]): AlertDay[] => {
  const days = new Map<string, PriceAlert[]>();

  [...alerts]
    .sort((a, b) => Date.parse(alertDate(b)) - Date.parse(alertDate(a)))
    .forEach((alert) => {
      const label = formatDayLabel(alertDate(alert));
      const day = days.get(label);
      if (day) day.push(alert);
      else days.set(label, [alert]);
    });

  return [...days].map(([label, dayAlerts]) => ({ label, alerts: dayAlerts }));
};
