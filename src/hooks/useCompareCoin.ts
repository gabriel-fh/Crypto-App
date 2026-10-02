import { useCallback, useRef, useState } from "react";
import { CURRENCY } from "@/constants/api";
import { CHART_RANGES, DETAIL_CHART_RANGES } from "@/constants/chart";
import { useCoinById } from "@/hooks/useCoinById";
import { useUnavailableChartRanges } from "@/hooks/useUnavailableChartRanges";
import type { ChartRange, Coin } from "@/types/coin";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";

export const useCompareCoin = (baseId: string) => {
  const [compareCoin, setCompareCoin] = useState<Coin | null>(null);
  const [chartRange, setChartRange] = useState<ChartRange>("24h");

  const { coin: compareDetails } = useCoinById(compareCoin?.id ?? "");
  const unavailableRanges = useUnavailableChartRanges(baseId, compareCoin?.id);

  const compareRef = useRef<BottomSheetModal>(null);

  const openCompare = useCallback(() => compareRef.current?.present(), []);

  const selectCompare = useCallback((selected: Coin) => {
    setCompareCoin(selected);
    compareRef.current?.dismiss();
  }, []);

  // Sair da comparacao tira a ultima hora da lista, entao a selecao volta para 24 H
  const clearCompare = useCallback(() => {
    setCompareCoin(null);
    setChartRange((current) => (current === "1h" ? "24h" : current));
  }, []);

  const compareStats = compareCoin
    ? {
        marketCap: compareDetails?.market_data.market_cap[CURRENCY],
        volume: compareDetails?.market_data.total_volume[CURRENCY],
        circulatingSupply: compareDetails?.market_data.circulating_supply,
        // O rank ja veio na lista do sheet, entao a Popularidade preenche no toque,
        // sem esperar o detalhamento da segunda moeda.
        rank: compareDetails?.market_cap_rank ?? compareCoin.market_cap_rank,
      }
    : undefined;

  return {
    compareCoin,
    compareDetails,
    compareStats,
    compareRef,
    openCompare,
    selectCompare,
    clearCompare,
    chartRange,
    setChartRange,
    chartRanges: compareCoin ? CHART_RANGES : DETAIL_CHART_RANGES,
    chartRangeLabel: CHART_RANGES.find((range) => range.key === chartRange)?.spokenLabel,
    unavailableRanges,
  };
};
