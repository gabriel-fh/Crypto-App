import CoinChart from "@/components/coinDetails/CoinChart";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import CoinMarketStats from "@/components/coinDetails/CoinMarketStats";
import ChartRangeFilter from "@/components/coinDetails/ChartRangeFilter";
import CoinPriceSummary from "@/components/coinDetails/CoinPriceSummary";
import AlertsSection from "@/components/ui/AlertsSection";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useCoinById } from "@/hooks/useCoinById";
import { useCoinDetailsRefresh } from "@/hooks/useCoinDetailsRefresh";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { usePeriodPriceChange } from "@/hooks/usePeriodPriceChange";
import { useUnavailableChartRanges } from "@/hooks/useUnavailableChartRanges";
import { useCoinAlerts, useRemoveAlert } from "@/store/alerts.store";
import { useIsFavorite, useToggleFavorite } from "@/store/favorites.store";
import { CURRENCY, DATA_STALE_TIME } from "@/constants/api";
import { CHART_RANGES, CHART_RANGE_DAYS } from "@/constants/chart";
import type { ChartRange } from "@/types/coin";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";


export { default as ErrorBoundary } from "@/components/ui/RouteErrorFallback";

export default function CoinDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coin, state, updatedAt } = useCoinById(id);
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
  const unavailableRanges = useUnavailableChartRanges(id);
  const chartRangeLabel = CHART_RANGES.find((range) => range.key === chartRange)?.spokenLabel;

  useAutoRefreshOnFocus({ refresh, updatedAt, isRefreshing, staleAfter: DATA_STALE_TIME });
  useReportDataAge([updatedAt, chartUpdatedAt]);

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
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
      >
        <CoinPriceSummary
          price={coin.market_data.current_price[CURRENCY]}
          change={change}
          changePercentage={changePercentage}
          isChangeLoading={isChangeLoading}
        />

        <CoinChart id={id} days={CHART_RANGE_DAYS[chartRange]} rangeLabel={chartRangeLabel} />
        <ChartRangeFilter value={chartRange} onChange={setChartRange} unavailable={unavailableRanges} />
        <CoinMarketStats
          marketCap={coin.market_data.market_cap[CURRENCY]}
          volume={coin.market_data.total_volume[CURRENCY]}
          circulatingSupply={coin.market_data.circulating_supply}
          rank={coin.market_cap_rank}
        />

        <AlertsSection
          alerts={alerts}
          onDelete={removeAlert}
          emptyTitle="Nenhum alerta para esta moeda"
          emptyDescription={`Crie um alerta para acompanhar as variações de ${coin.name}.`}
          onCreate={() => router.push({ pathname: "/newAlert", params: { coinId: id } })}
        />
      </ScrollView>
    </View>
  );
}
