import { useCallback } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import CoinCompareContent from "@/components/coinDetails/CoinCompareContent";
import CoinDetailsContent from "@/components/coinDetails/CoinDetailsContent";
import CoinDetailsFallback from "@/components/coinDetails/CoinDetailsFallback";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import Coincard from "@/components/ui/Coincard";
import CoinPickerSheet from "@/components/ui/CoinPickerSheet";
import { DATA_STALE_TIME } from "@/constants/api";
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
import { refreshControlTheme } from "@/theme/refreshControl";
import type { Coin } from "@/types/coin";

export { default as ErrorBoundary } from "@/components/ui/RouteErrorFallback";

const contentContainerStyle = { flexGrow: 1 };

export default function CoinDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coin, state, updatedAt } = useCoinById(id);
  const isOnline = useIsOnline();
  const isFavorite = useIsFavorite(id);
  const toggleFavorite = useToggleFavorite();
  const alerts = useCoinAlerts(id);
  const removeAlert = useRemoveAlert();

  const { compareCoin, compareDetails, compareStats, compareRef, openCompare, selectCompare, clearCompare, chart } =
    useCompareCoin(id);

  const priceChange = usePeriodPriceChange(id, chart.range, coin);
  const { refresh, isRefreshing } = useCoinDetailsRefresh(id, CHART_RANGE_DAYS[chart.range]);

  useAutoRefreshOnFocus({ refresh, updatedAt, isRefreshing, staleAfter: DATA_STALE_TIME });
  useReportDataAge([updatedAt, priceChange.updatedAt]);

  const onToggleFavorite = useCallback(() => toggleFavorite(id), [toggleFavorite, id]);

  const createAlert = useCallback(() => router.push({ pathname: "/newAlert", params: { coinId: id } }), [id]);

  const renderCompareCoin = useCallback(
    (item: Coin) => <Coincard coin={item} onPress={selectCompare} pressHint="Seleciona a moeda para comparar" />,
    [selectCompare],
  );

  if (state !== "ok" || coin == null) {
    return (
      <CoinDetailsFallback
        state={state}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onRetry={refresh}
      />
    );
  }

  return (
    <View className="flex-1">
      <CoinDetailsHeader
        name={coin.name}
        symbol={coin.symbol}
        image={coin.image.small}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onComparePress={isOnline && compareCoin == null ? openCompare : undefined}
        onClearCompare={compareCoin != null ? clearCompare : undefined}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={contentContainerStyle}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
      >
        {compareCoin ? (
          <CoinCompareContent
            id={id}
            coin={coin}
            compareCoin={compareCoin}
            compareDetails={compareDetails}
            compareStats={compareStats}
            chart={chart}
          />
        ) : (
          <CoinDetailsContent
            id={id}
            coin={coin}
            chart={chart}
            priceChange={priceChange}
            alerts={alerts}
            onDeleteAlert={removeAlert}
            onCreateAlert={createAlert}
          />
        )}
      </ScrollView>

      <CoinPickerSheet ref={compareRef} title="Comparar" renderCoin={renderCompareCoin} searchable excludeId={id} />
    </View>
  );
}
