import { coinKeyExtractor, renderCoinItem } from "@/components/ui/Coincard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useTopGainers } from "@/hooks/useTopGainers";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";
import { useRef } from "react";
import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native";
import type { Coin } from "@/types/coin";

export default function Index() {
  const { coins, state } = useTopGainers();
  const { refresh, isRefreshing } = useMarketsRefresh();

  const listRef = useRef<FlatList<Coin>>(null);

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
          renderItem={renderCoinItem}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
        />
      ) : (
        <QueryStateMessage state={state} onRetry={refresh} />
      )}
    </View>
  );
}
