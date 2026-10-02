import { useCallback, useRef } from "react";
import { ActivityIndicator, RefreshControl, View } from "react-native";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import Coincard from "@/components/ui/Coincard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { MARKETS_STALE_TIME } from "@/constants/api";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import { useTopGainers } from "@/hooks/useTopGainers";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";
import type { Coin } from "@/types/coin";
import { idKeyExtractor } from "@/utils/list";

const contentContainerStyle = { paddingVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

export default function Index() {
  const { coins, state, updatedAt } = useTopGainers();
  const { refresh, isRefreshing } = useMarketsRefresh();

  useAutoRefreshOnFocus({ refresh, updatedAt, isRefreshing, staleAfter: MARKETS_STALE_TIME });
  useReportDataAge([updatedAt]);

  const listRef = useRef<FlashListRef<Coin>>(null);
  const router = useRouter();
  const onPressCoin = useCallback(
    (coin: Coin) => {
      router.push({ pathname: "/coinDetails/[id]", params: { id: coin.id } });
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Coin }) => <Coincard coin={item} onPress={onPressCoin} />,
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
        <FlashList
          ref={listRef}
          data={coins}
          keyExtractor={idKeyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={contentContainerStyle}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
        />
      ) : (
        <QueryStateMessage state={state} onRetry={refresh} />
      )}
    </View>
  );
}
