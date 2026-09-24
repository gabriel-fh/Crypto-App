import { CURRENCY } from "@/service/api/client";

const LOCALE = "pt-BR";

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY.toUpperCase(),
});

const decimalFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatCurrency = (value: number) => currencyFormatter.format(value);

export const formatSignedDecimal = (value: number) =>
  `${value >= 0 ? "+" : "-"} ${decimalFormatter.format(Math.abs(value))}`;

export const formatPercent = (value: number) => `${decimalFormatter.format(value)}%`;

const pad = (value: number) => String(value).padStart(2, "0");

export const formatChartTick = (timestamp: number, days: number) => {
  const date = new Date(timestamp);
  return days <= 1
    ? `${pad(date.getHours())}:${pad(date.getMinutes())}`
    : `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
};
