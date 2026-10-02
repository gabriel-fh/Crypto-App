import { useCallback } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import AlertsSection from "@/components/alerts/AlertsSection";
import ChartRangeFilter from "@/components/coinDetails/ChartRangeFilter";
import CoinChart from "@/components/coinDetails/CoinChart";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import CoinMarketStats from "@/components/coinDetails/CoinMarketStats";
import CoinPriceSummary from "@/components/coinDetails/CoinPriceSummary";
import CompareChart from "@/components/coinDetails/CompareChart";
import CompareSummary from "@/components/coinDetails/CompareSummary";
import Coincard from "@/components/ui/Coincard";
import CoinPickerSheet from "@/components/ui/CoinPickerSheet";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { CURRENCY, DATA_STALE_TIME } from "@/constants/api";
import { CHART_RANGE_DAYS } from "@/constants/chart";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useCoinById } from "@/hooks/useCoinById";
import { useCoinDetailsRefresh } from "@/hooks/useCoinDetailsRefresh";
import { useCompareCoin } from "@/hooks/useCompareCoin";
import { useIsOnline } from "@/hooks/useIsOnline";
import { usePeriodPriceChange } from "@/hooks/usePeriodPriceChange";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useCoinAlerts, useRemoveAlert } from "@/store/alerts.store";
import { useIsFavorite, useToggleFavorite } from "@/store/favorites.store";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";
import type { Coin } from "@/types/coin";

export { default as ErrorBoundary } from "@/components/ui/RouteErrorFallback";

export default function CoinDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coin, state, updatedAt } = useCoinById(id);
  const isOnline = useIsOnline();
  const isFavorite = useIsFavorite(id);
  const toggleFavorite = useToggleFavorite();
  const alerts = useCoinAlerts(id);
  const removeAlert = useRemoveAlert();

  const {
    compareCoin,
    compareDetails,
    compareStats,
    compareRef,
    openCompare,
    selectCompare,
    clearCompare,
    chartRange,
    setChartRange,
    chartRanges,
    chartRangeLabel,
    unavailableRanges,
  } = useCompareCoin(id);

  const {
    change,
    changePercentage,
    isLoading: isChangeLoading,
    updatedAt: chartUpdatedAt,
  } = usePeriodPriceChange(id, chartRange, coin);
  const { refresh, isRefreshing } = useCoinDetailsRefresh(id, CHART_RANGE_DAYS[chartRange]);

  useAutoRefreshOnFocus({ refresh, updatedAt, isRefreshing, staleAfter: DATA_STALE_TIME });
  useReportDataAge([updatedAt, chartUpdatedAt]);

  const renderCompareCoin = useCallback(
    (item: Coin) => <Coincard coin={item} onPress={selectCompare} pressHint="Seleciona a moeda para comparar" />,
    [selectCompare],
  );

  if (state !== "ok" || coin == null) {
    return (
      <View className="flex-1">
        <CoinDetailsHeader isFavorite={isFavorite} onToggleFavorite={() => toggleFavorite(id)} />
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
          ranges={chartRanges}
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

      <CoinPickerSheet ref={compareRef} title="Comparar" renderCoin={renderCompareCoin} searchable excludeId={id} />
    </View>
  );
}
