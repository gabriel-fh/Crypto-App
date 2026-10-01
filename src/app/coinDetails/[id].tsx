import CoinChart from "@/components/coinDetails/CoinChart";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import CoinMarketStats from "@/components/coinDetails/CoinMarketStats";
import ChartRangeFilter from "@/components/coinDetails/ChartRangeFilter";
import CoinPriceSummary from "@/components/coinDetails/CoinPriceSummary";
import CompareChart from "@/components/coinDetails/CompareChart";
import CompareSummary from "@/components/coinDetails/CompareSummary";
import AlertsSection from "@/components/ui/AlertsSection";
import Coincard from "@/components/ui/Coincard";
import CoinPickerSheet from "@/components/ui/CoinPickerSheet";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useCoinById } from "@/hooks/useCoinById";
import { useCoinDetailsRefresh } from "@/hooks/useCoinDetailsRefresh";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { usePeriodPriceChange } from "@/hooks/usePeriodPriceChange";
import { useUnavailableChartRanges } from "@/hooks/useUnavailableChartRanges";
import { useCoinAlerts, useRemoveAlert } from "@/store/alerts.store";
import { useIsFavorite, useToggleFavorite } from "@/store/favorites.store";
import { CURRENCY, DATA_STALE_TIME } from "@/constants/api";
import { CHART_RANGES, CHART_RANGE_DAYS, DETAIL_CHART_RANGES } from "@/constants/chart";
import type { ChartRange, Coin } from "@/types/coin";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";

export { default as ErrorBoundary } from "@/components/ui/RouteErrorFallback";

export default function CoinDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coin, state, updatedAt } = useCoinById(id);
  const isOnline = useIsOnline();
  const [compareCoin, setCompareCoin] = useState<Coin | null>(null);
  const { coin: compareDetails } = useCoinById(compareCoin?.id ?? "");
  const isFavorite = useIsFavorite(id);
  const toggleFavorite = useToggleFavorite();
  const alerts = useCoinAlerts(id);
  const removeAlert = useRemoveAlert();
  const [chartRange, setChartRange] = useState<ChartRange>("24h");
  const {
    change,
    changePercentage,
    isLoading: isChangeLoading,
    updatedAt: chartUpdatedAt,
  } = usePeriodPriceChange(id, chartRange, coin);
  const { refresh, isRefreshing } = useCoinDetailsRefresh(id, CHART_RANGE_DAYS[chartRange]);
  const unavailableRanges = useUnavailableChartRanges(id, compareCoin?.id);
  const chartRangeLabel = CHART_RANGES.find((range) => range.key === chartRange)?.spokenLabel;

  useAutoRefreshOnFocus({ refresh, updatedAt, isRefreshing, staleAfter: DATA_STALE_TIME });
  useReportDataAge([updatedAt, chartUpdatedAt]);

  const compareRef = useRef<BottomSheetModal>(null);

  const openCompare = useCallback(() => compareRef.current?.present(), []);

  const selectCompare = useCallback((selected: Coin) => {
    setCompareCoin(selected);
    compareRef.current?.dismiss();
  }, []);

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

  const renderCompareCoin = useCallback(
    (item: Coin) => (
      <View className="pb-3">
        <Coincard coin={item} onPress={selectCompare} pressHint="Seleciona a moeda para comparar" />
      </View>
    ),
    [selectCompare],
  );

  if (state !== "ok" || coin == null) {
    return (
      <View className="flex-1">
        <CoinDetailsHeader
          isFavorite={isFavorite}
          onToggleFavorite={() => toggleFavorite(id)}
        />
        {state === "loading" ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator
              color={colors.primary.DEFAULT}
              accessibilityLabel="Carregando a moeda"
              accessibilityLiveRegion="polite"
            />
          </View>
        ) : (
          <QueryStateMessage state={state === "ok" ? "error-empty" : state} onRetry={refresh} />
        )}
      </View>
    );
  }

  return (
    <View className="flex-1">
      <CoinDetailsHeader
        name={coin.name}
        symbol={coin.symbol}
        image={coin.image.small}
        isFavorite={isFavorite}
        onToggleFavorite={() => toggleFavorite(id)}
        onComparePress={isOnline && compareCoin == null ? openCompare : undefined}
        onClearCompare={compareCoin != null ? clearCompare : undefined}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
      >
        {compareCoin ? (
          <CompareSummary
            base={{
              name: coin.name,
              symbol: coin.symbol,
              image: coin.image.small,
              price: coin.market_data.current_price[CURRENCY],
            }}
            target={{
              name: compareCoin.name,
              symbol: compareCoin.symbol,
              image: compareCoin.image,
              price: compareDetails?.market_data.current_price[CURRENCY] ?? compareCoin.current_price,
            }}
          />
        ) : (
          <CoinPriceSummary
            price={coin.market_data.current_price[CURRENCY]}
            change={change}
            changePercentage={changePercentage}
            isChangeLoading={isChangeLoading}
          />
        )}

        {compareCoin ? (
          <CompareChart
            baseId={id}
            targetId={compareCoin.id}
            baseName={coin.name}
            targetName={compareCoin.name}
            range={chartRange}
            rangeLabel={chartRangeLabel}
          />
        ) : (
          <CoinChart id={id} range={chartRange} rangeLabel={chartRangeLabel} />
        )}
        <ChartRangeFilter
          value={chartRange}
          onChange={setChartRange}
          ranges={compareCoin ? CHART_RANGES : DETAIL_CHART_RANGES}
          unavailable={unavailableRanges}
        />
        <CoinMarketStats
          marketCap={coin.market_data.market_cap[CURRENCY]}
          volume={coin.market_data.total_volume[CURRENCY]}
          circulatingSupply={coin.market_data.circulating_supply}
          rank={coin.market_cap_rank}
          compare={compareStats}
          names={compareCoin ? [coin.name, compareCoin.name] : undefined}
        />

        {compareCoin == null && (
          <AlertsSection
            alerts={alerts}
            onDelete={removeAlert}
            emptyTitle="Nenhum alerta para esta moeda"
            emptyDescription={`Crie um alerta para acompanhar as variações de ${coin.name}.`}
            onCreate={() => router.push({ pathname: "/newAlert", params: { coinId: id } })}
          />
        )}
      </ScrollView>

      <CoinPickerSheet
        ref={compareRef}
        title="Comparar"
        renderCoin={renderCompareCoin}
        searchable
        excludeId={id}
      />
    </View>
  );
}
