import { CURRENCY } from "@/constants/api";
import { LOCALE } from "@/constants/locale";
import type { ChartDays } from "@/types/coin";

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

const cryptoFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 8 });

// Abaixo de 1, duas casas arredondariam tudo para 0,00: R$ 1 vale cerca de 0,000003 BTC.
export const formatCryptoAmount = (value: number) => {
  if (!Number.isFinite(value) || value === 0) return decimalFormatter.format(0);
  return Math.abs(value) >= 1 ? decimalFormatter.format(value) : cryptoFormatter.format(value);
};

const integerFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

const COMPACT_UNITS = [
  { value: 1e12, singular: "trilhão", plural: "trilhões" },
  { value: 1e9, singular: "bilhão", plural: "bilhões" },
  { value: 1e6, singular: "milhão", plural: "milhões" },
];

// Escreve valores grandes por extenso: `formatCompact(20_090_000)` → "20,09 milhões". 
const toCompact = (value: number, formatNumber: (value: number) => string) => {
  const unit = COMPACT_UNITS.find(({ value: unitValue }) => Math.abs(value) >= unitValue);
  if (!unit) return null;
  const scaled = value / unit.value;
  return `${formatNumber(scaled)} ${Math.abs(scaled) < 2 ? unit.singular : unit.plural}`;
};

export const formatCompact = (value: number) =>
  toCompact(value, (scaled) => decimalFormatter.format(scaled)) ?? integerFormatter.format(value);

export const formatCompactCurrency = (value: number) => toCompact(value, formatCurrency) ?? formatCurrency(value);

const pad = (value: number) => String(value).padStart(2, "0");

export const formatChartTick = (timestamp: number, days: ChartDays) => {
  const date = new Date(timestamp);
  if (days !== "max" && days <= 1) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (days !== "max" && days <= 180) return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
  return `${pad(date.getMonth() + 1)}/${String(date.getFullYear()).slice(-2)}`;
};

export const formatSignedCurrency = (value: number) =>
  `${value >= 0 ? "+" : "-"}${formatCurrency(Math.abs(value))}`;

export const formatSignedPercent = (value: number) =>
  `${value >= 0 ? "+" : "-"}${formatPercent(Math.abs(value))}`;

export const formatDayLabel = (timestamp: number | string) => {
  const date = new Date(timestamp);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
};
