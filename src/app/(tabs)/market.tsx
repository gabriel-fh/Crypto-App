import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, RefreshControl, View } from "react-native";
import Coincard, { coinKeyExtractor } from "@/components/ui/Coincard";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs from "@/components/market/MarketTabs";
import StateMessage, { QueryStateMessage } from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import { refreshControlTheme } from "@/theme/refreshControl";
import { useFavoriteCoins } from "@/hooks/useFavoriteCoins";
import { useMarketsList } from "@/hooks/useMarketsList";
import { useGlobalMarket } from "@/hooks/useGetGlobalMarket";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import type { MarketTab } from "@/types/market";
import type { Coin } from "@/types/coin";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import ReorderableList, { reorderItems, type ReorderableListReorderEvent } from "react-native-reorderable-list";
import { Gesture } from "react-native-gesture-handler";
import DraggableCoincard from "@/components/market/DraggableCoincard";
import { dragEndHaptic } from "@/utils/haptics";
import { scheduleOnRN } from "react-native-worklets";
import { useReorderFavorites } from "@/store/favorites.store";
import { onMarketsCollapsed } from "@/service/query-client";

const contentContainerStyle = { paddingVertical: 16 };

const reorderableContentContainerStyle = { paddingTop: 16, paddingBottom: 4 };

const reorderableStyle = { flex: 1 };

const dragPanGesture = Gesture.Pan().activateAfterLongPress(520);

const ItemSeparator = () => <View className="h-3" />;

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");
  const [isDragging, setIsDragging] = useState(false);

  const isFavorites = tab === "favorites";

  const market = useMarketsList(tab);
  const marketRefresh = useMarketsRefresh();
  const favorites = useFavoriteCoins();

  const globalMarket = useGlobalMarket();

  const { coins, state } = isFavorites ? favorites : market;
  const { refresh, isRefreshing } = isFavorites ? favorites : marketRefresh;
  const { loadMore, isFetchingMore } = market;

  useReportDataAge([isFavorites ? favorites.updatedAt : market.updatedAt, globalMarket.updatedAt]);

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
        draggable={isFavorites}
        onPress={onPressCoin}
      />
    ),
    [onPressCoin, isFavorites],
  );

  const showAllCoins = useCallback(() => setTab("all"), []);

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

  const onDragStart = useCallback(() => {
    "worklet";
    scheduleOnRN(setIsDragging, true);
  }, []);

  const onDragEnd = useCallback(() => {
    "worklet";
    scheduleOnRN(setIsDragging, false);
  }, []);

  useEffect(() => {
    listRef.current?.scrollToTop({ animated: false });
  }, [tab]);

  useEffect(() => onMarketsCollapsed(() => listRef.current?.scrollToTop({ animated: false })), []);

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
      ) : isFavorites ? (
        coins.length === 0 ? (
          <StateMessage
            icon="star"
            title="Nenhum favorito adicionado"
            description="Toque na estrela no detalhamento de uma moeda para acompanhá-la por aqui."
            actionLabel="Ver mercado"
            onAction={showAllCoins}
          />
        ) : (
          <ReorderableList
            style={reorderableStyle}
            data={coins}
            keyExtractor={coinKeyExtractor}
            renderItem={renderFavoriteItem}
            onReorder={onReorder}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            panGesture={dragPanGesture}
            contentContainerStyle={reorderableContentContainerStyle}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={refresh}
                enabled={!isDragging}
                {...refreshControlTheme}
              />
            }
          />
        )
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
