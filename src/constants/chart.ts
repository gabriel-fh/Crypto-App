import type { ChartDays, ChartRange } from "@/types/coin";

export const CHART_RANGES: { key: ChartRange; label: string; spokenLabel: string }[] = [
  { key: "24h", label: "24 H", spokenLabel: "Últimas 24 horas" },
  { key: "7d", label: "1 S", spokenLabel: "Última semana" },
  { key: "30d", label: "1 M", spokenLabel: "Último mês" },
  { key: "180d", label: "6 M", spokenLabel: "Últimos 6 meses" },
  { key: "1y", label: "1 A", spokenLabel: "Último ano" },
  { key: "max", label: "Todo", spokenLabel: "Todo o período" },
];

export const CHART_RANGE_DAYS: Record<ChartRange, ChartDays> = {
  "24h": 1,
  "7d": 7,
  "30d": 30,
  "180d": 180,
  "1y": 365,
  // A chave Demo da CoinGecko limita o histórico a 365 dias.
  max: 365,
};
