import { SPARKLINE_POINTS, SPARKLINE_SCALE } from "@/constants/api";
import { downsampleEvenly } from "./downsample";

export const toSparklineShape = (prices: number[]) => {
  const points = downsampleEvenly(prices, SPARKLINE_POINTS);
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min;

  if (range === 0) return points.map(() => 0);

  return points.map((price) => Math.round(((price - min) / range) * SPARKLINE_SCALE));
};
