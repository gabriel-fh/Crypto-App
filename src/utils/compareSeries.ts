import type { ChartPoint } from "@/types/coin";

export type ComparePoint = {
  timestamp: number;
  base: number;
  target: number;
};

const toPercentChange = (points: ChartPoint[]) => {
  const start = points[0]?.price;
  if (!start) return [];
  return points.map((point) => ((point.price - start) / start) * 100);
};


export const buildCompareSeries = (base: ChartPoint[], target: ChartPoint[], maxPoints: number): ComparePoint[] => {
  const count = Math.min(base.length, target.length, maxPoints);
  if (count < 2) return [];

  const basePercent = toPercentChange(base);
  const targetPercent = toPercentChange(target);
  if (basePercent.length === 0 || targetPercent.length === 0) return [];

  const pick = (length: number, index: number) => Math.round((index * (length - 1)) / (count - 1));

  return Array.from({ length: count }, (_, index) => {
    const baseIndex = pick(base.length, index);
    return {
      timestamp: base[baseIndex].timestamp,
      base: basePercent[baseIndex],
      target: targetPercent[pick(target.length, index)],
    };
  });
};
