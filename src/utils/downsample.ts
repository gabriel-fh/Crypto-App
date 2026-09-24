import type { ChartPoint } from "@/types/coin";

export const downsampleEvenly = (values: number[], maxPoints: number) => {
  if (values.length <= maxPoints) return values;
  const stride = values.length / maxPoints;
  const out: number[] = [];
  for (let i = 0; i < maxPoints; i++) out.push(values[Math.floor(i * stride)]);
  out.push(values[values.length - 1]);
  return out;
};

const findExtremeIndexes = (points: ChartPoint[]) => {
  let maxIndex = 0;
  let minIndex = 0;
  points.forEach((point, index) => {
    if (point.price > points[maxIndex].price) maxIndex = index;
    if (point.price < points[minIndex].price) minIndex = index;
  });
  return [maxIndex, minIndex];
};

export const downsampleChartPoints = (points: ChartPoint[], threshold: number): ChartPoint[] => {
  if (threshold < 3 || points.length <= threshold) return points;

  const keptIndexes = new Set<number>([0, points.length - 1]);
  const bucketSize = (points.length - 2) / (threshold - 2);
  let previousIndex = 0;

  for (let bucket = 0; bucket < threshold - 2; bucket++) {
    const start = Math.floor(bucket * bucketSize) + 1;
    const end = Math.min(Math.floor((bucket + 1) * bucketSize) + 1, points.length - 1);

    const nextStart = end;
    const nextEnd = Math.min(Math.floor((bucket + 2) * bucketSize) + 1, points.length);
    let avgX = 0;
    let avgY = 0;
    for (let i = nextStart; i < nextEnd; i++) {
      avgX += points[i].timestamp;
      avgY += points[i].price;
    }
    const nextCount = nextEnd - nextStart;
    avgX /= nextCount;
    avgY /= nextCount;

    const previous = points[previousIndex];
    let maxArea = -1;
    let selectedIndex = start;
    for (let i = start; i < end; i++) {
      const area = Math.abs(
        (previous.timestamp - avgX) * (points[i].price - previous.price) -
          (previous.timestamp - points[i].timestamp) * (avgY - previous.price),
      );
      if (area > maxArea) {
        maxArea = area;
        selectedIndex = i;
      }
    }

    keptIndexes.add(selectedIndex);
    previousIndex = selectedIndex;
  }

  for (const index of findExtremeIndexes(points)) keptIndexes.add(index);

  return [...keptIndexes].sort((a, b) => a - b).map((index) => points[index]);
};
