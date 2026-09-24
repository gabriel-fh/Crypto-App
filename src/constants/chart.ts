import type { ChartDays, ChartRange } from "@/types/coin";

export const CHART_RANGES: { key: ChartRange; label: string }[] = [
  { key: "24h", label: "24 H" },
  { key: "7d", label: "1 S" },
  { key: "30d", label: "1 M" },
  { key: "180d", label: "6 M" },
  { key: "1y", label: "1 A" },
  { key: "max", label: "Todo" },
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
