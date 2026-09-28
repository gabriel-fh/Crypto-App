import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import Coincard, { coinKeyExtractor } from "@/components/ui/Coincard";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs from "@/components/market/MarketTabs";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import { useMarketsList } from "@/hooks/useMarketsList";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import type { MarketTab } from "@/types/market";
import type { Coin } from "@/types/coin";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import ReorderableList, { reorderItems, type ReorderableListReorderEvent } from "react-native-reorderable-list";
import DraggableCoincard from "@/components/market/DraggableCoincard";
import { dragEndHaptic } from "@/utils/haptics";
import { useReorderFavorites } from "@/store/favorites.store";

const contentContainerStyle = { paddingVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");

  const { coins, state, loadMore, isFetchingMore } = useMarketsList(tab);
  const { refresh, isRefreshing } = useMarketsRefresh();

  const listRef = useRef<FlashListRef<Coin>>(null);
  const router = useRouter();
  const reorderFavorites = useReorderFavorites();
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
        draggable={tab === "favorites"}
        onPress={onPressCoin}
      />
    ),
    [onPressCoin, tab],
  );

  const renderFavoriteItem = useCallback(
    ({ item }: { item: Coin }) => <DraggableCoincard coin={item} onPress={onPressCoin} />,
    [onPressCoin],
  );

  const onReorder = useCallback(
    ({ from, to }: ReorderableListReorderEvent) => {
      dragEndHaptic();
      reorderFavorites(reorderItems(coins.map((coin) => coin.id), from, to));
    },
    [coins, reorderFavorites],
  );

  useEffect(() => {
    listRef.current?.scrollToTop({ animated: false });
  }, [tab]);

  useTabPressScrollToTop(listRef);

  return (
    <View className="flex-1">
      <MarketHeader />
      <MarketTabs value={tab} onChange={setTab} />
      {state === "loading" ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            color={colors.primary.DEFAULT}
            accessibilityLabel="Carregando as moedas"
            accessibilityLiveRegion="polite"
          />
        </View>
      ) : state !== "ok" ? (
        <QueryStateMessage state={state} onRetry={refresh} />
      ) : tab === "favorites" ? (
        <ReorderableList
          data={coins}
          keyExtractor={coinKeyExtractor}
          renderItem={renderFavoriteItem}
          onReorder={onReorder}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={contentContainerStyle}
          onRefresh={refresh}
          refreshing={isRefreshing}
        />
      ) : (
        <FlashList
          ref={listRef}
          data={coins}
          keyExtractor={coinKeyExtractor}
          renderItem={renderItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          maintainVisibleContentPosition={{ disabled: true }}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={contentContainerStyle}
          onRefresh={refresh}
          refreshing={isRefreshing}
          ListFooterComponent={
            isFetchingMore ? (
              <ActivityIndicator style={{ marginVertical: 16 }} accessible accessibilityLabel="Carregando mais moedas" />
            ) : null
          }
        />
      )}
    </View>
  );
}
