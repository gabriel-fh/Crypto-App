import type { ChartDays, ChartRange } from "@/types/coin";

export type ChartRangeOption = { key: ChartRange; label: string; spokenLabel: string };

export const CHART_RANGES: ChartRangeOption[] = [
  { key: "1h", label: "1 H", spokenLabel: "Última hora" },
  { key: "24h", label: "24 H", spokenLabel: "Últimas 24 horas" },
  { key: "7d", label: "1 S", spokenLabel: "Última semana" },
  { key: "15d", label: "15 D", spokenLabel: "Últimos 15 dias" },
  { key: "30d", label: "1 M", spokenLabel: "Último mês" },
  { key: "180d", label: "6 M", spokenLabel: "Últimos 6 meses" },
  { key: "1y", label: "1 A", spokenLabel: "Último ano" },
  { key: "max", label: "Todo", spokenLabel: "Todo o período" },
];

// A última hora só existe comparando, sozinho, o detalhamento começa em 24 H.
export const DETAIL_CHART_RANGES = CHART_RANGES.filter((range) => range.key !== "1h");

export const CHART_RANGE_DAYS: Record<ChartRange, ChartDays> = {
  "1h": 1,
  "24h": 1,
  "7d": 7,
  "15d": 15,
  "30d": 30,
  "180d": 180,
  "1y": 365,
  // A chave Demo da CoinGecko limita o histórico a 365 dias.
  max: 365,
};

// A API nao tem janela menor que um dia. A ultima hora e um recorte do mesmo
// `days=1` do periodo de 24 H, entao o cache de 24 H serve para a ultima hora
export const CHART_RANGE_WINDOW_MS: Partial<Record<ChartRange, number>> = {
  "1h": 60 * 60 * 1000,
};

export const CHART_HEIGHT = 460;

export const CHART_LINE_WIDTH = 1.5;

// Um ponto a cada 2 px evita que oscilações densas virem riscos verticais grudados.
export const CHART_PIXELS_PER_POINT = 2;
