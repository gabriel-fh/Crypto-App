import Coincard, { coinKeyExtractor } from "@/components/ui/Coincard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useTopGainers } from "@/hooks/useTopGainers";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";
import { useCallback, useRef } from "react";
import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native";
import { useRouter } from "expo-router";
import { MARKETS_STALE_TIME } from "@/constants/api";
import type { Coin } from "@/types/coin";

export default function Index() {
  const { coins, state, updatedAt } = useTopGainers();
  const { refresh, isRefreshing } = useMarketsRefresh();

  useAutoRefreshOnFocus({ refresh, updatedAt, isRefreshing, staleAfter: MARKETS_STALE_TIME });
  useReportDataAge([updatedAt]);

  const listRef = useRef<FlatList<Coin>>(null);
  const router = useRouter();
  const onPressCoin = useCallback(
    (coin: Coin) => {
      router.push({ pathname: "/coinDetails/[id]", params: { id: coin.id } });
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Coin }) => (
      <Coincard
        coin={item}
        onPress={onPressCoin}
      />
    ),
    [onPressCoin],
  );

  useTabPressScrollToTop(listRef);

  return (
    <View className="flex-1">
      <ScreenHeader title="Moedas em Alta" />

      {state === "loading" ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            color={colors.primary.DEFAULT}
            accessibilityLabel="Carregando as moedas em alta"
            accessibilityLiveRegion="polite"
          />
        </View>
      ) : state === "ok" ? (
        <FlatList
          ref={listRef}
          data={coins}
          keyExtractor={coinKeyExtractor}
          contentContainerClassName="gap-3 py-4"
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
        />
      ) : (
        <QueryStateMessage state={state} onRetry={refresh} />
      )}
    </View>
  );
}
