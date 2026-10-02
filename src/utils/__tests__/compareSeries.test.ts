import type { ChartPoint } from "@/types/coin";
import { buildCompareSeries } from "@/utils/compareSeries";

const STEP = 60_000;

const series = (prices: number[]): ChartPoint[] => prices.map((price, index) => ({ timestamp: index * STEP, price }));

describe("buildCompareSeries", () => {
  it("não desenha nada com menos de dois pontos em comum", () => {
    expect(buildCompareSeries([], [], 100)).toEqual([]);
    expect(buildCompareSeries(series([1]), series([1]), 100)).toEqual([]);
    expect(buildCompareSeries(series([1, 2]), series([1]), 100)).toEqual([]);
    expect(buildCompareSeries(series([1, 2]), series([1, 2]), 1)).toEqual([]);
  });

  it("não desenha nada quando o preço inicial é zero", () => {
    expect(buildCompareSeries(series([0, 10]), series([5, 10]), 100)).toEqual([]);
    expect(buildCompareSeries(series([5, 10]), series([0, 10]), 100)).toEqual([]);
  });

  it("reduz as duas séries ao menor tamanho em comum", () => {
    const result = buildCompareSeries(series([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), series([1, 2, 3, 4]), 100);
    expect(result).toHaveLength(4);
  });

  it("respeita o teto de pontos", () => {
    const long = series(Array.from({ length: 50 }, (_, index) => 100 + index));
    expect(buildCompareSeries(long, long, 5)).toHaveLength(5);
  });

  it("começa as duas séries em zero", () => {
    const [first] = buildCompareSeries(series([100, 125, 150]), series([10, 7.5, 5]), 100);
    expect(first.base).toBe(0);
    expect(first.target).toBe(0);
  });

  it("termina na variação total do período", () => {
    const result = buildCompareSeries(series([100, 125, 150]), series([10, 7.5, 5]), 100);
    expect(result.at(-1)).toEqual({ timestamp: 2 * STEP, base: 50, target: -50 });
  });
  it("iguala moedas de escalas diferentes com a mesma variação", () => {
    const result = buildCompareSeries(series([0.1, 0.105, 0.11]), series([500_000, 525_000, 550_000]), 100);

    result.forEach((point) => expect(point.base).toBeCloseTo(point.target, 6));
    expect(result.at(-1)?.base).toBeCloseTo(10, 6);
  });

  it("reamostra séries de densidades diferentes para os mesmos extremos", () => {
    const dense = series([200, 210, 220, 230, 240, 250, 260, 270, 280, 300]);
    const sparse = series([50, 40, 30]);
    const result = buildCompareSeries(dense, sparse, 100);

    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({ timestamp: 0, base: 0, target: 0 });
    expect(result.at(-1)?.base).toBeCloseTo(50, 6);
    expect(result.at(-1)?.target).toBeCloseTo(-40, 6);
  });

  it("usa o timestamp da série base", () => {
    const result = buildCompareSeries(series([100, 110, 120]), series([9, 8, 7]), 100);
    expect(result.map((point) => point.timestamp)).toEqual([0, STEP, 2 * STEP]);
  });
});
