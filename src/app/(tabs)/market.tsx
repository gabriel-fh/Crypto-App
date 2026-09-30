import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import Coincard, { coinKeyExtractor } from "@/components/ui/Coincard";
import FavoritesList from "@/components/market/FavoritesList";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs from "@/components/market/MarketTabs";
import SearchInput from "@/components/ui/SearchInput";
import StateMessage, { QueryStateMessage } from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import { useFavoriteCoins } from "@/hooks/useFavoriteCoins";
import { useMarketsList } from "@/hooks/useMarketsList";
import { useGlobalMarket } from "@/hooks/useGetGlobalMarket";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import type { MarketTab } from "@/types/market";
import type { Coin } from "@/types/coin";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { onMarketsCollapsed } from "@/service/query-client";
import { oldestTimestamp } from "@/utils/dataAge";
import { rankCoins } from "@/utils/search";
import { DATA_STALE_TIME, MARKETS_STALE_TIME } from "@/constants/api";

const contentContainerStyle = { paddingVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");
  const [isSearching, setIsSearching] = useState(false);
  const [term, setTerm] = useState("");

  // A busca corre sobre a lista inteira, e não sobre o recorte da aba aberta.
  const activeTab = isSearching ? "all" : tab;
  const isFavorites = activeTab === "favorites";

  const market = useMarketsList(activeTab);
  const marketRefresh = useMarketsRefresh();
  const favorites = useFavoriteCoins();

  const {
    refetch: refreshGlobal,
    isRefreshing: isRefreshingGlobal,
    updatedAt: globalUpdatedAt,
  } = useGlobalMarket();

  const { coins, state } = isFavorites ? favorites : market;
  const { refresh: refreshCoins, isRefreshing: isRefreshingCoins } = isFavorites ? favorites : marketRefresh;
  const { loadMore, isFetchingMore } = market;

  const listCoins = useMemo(() => (isSearching ? rankCoins(coins, term) : coins), [isSearching, coins, term]);

  const paginate = isSearching ? undefined : loadMore;

  const refresh = useCallback(() => {
    refreshCoins();
    refreshGlobal();
  }, [refreshCoins, refreshGlobal]);

  const isRefreshing = isRefreshingCoins || isRefreshingGlobal;
  const updatedAt = oldestTimestamp([isFavorites ? favorites.updatedAt : market.updatedAt, globalUpdatedAt]);

  // Favoritos é uma requisição pequena e por demanda do usuário; a lista geral é a cara.
  useAutoRefreshOnFocus({
    refresh,
    updatedAt,
    isRefreshing,
    staleAfter: isFavorites ? DATA_STALE_TIME : MARKETS_STALE_TIME,
  });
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

  const showAllCoins = useCallback(() => setTab("all"), []);

  const openSearch = useCallback(() => setIsSearching(true), []);

  const closeSearch = useCallback(() => {
    setIsSearching(false);
    setTerm("");
  }, []);

  useEffect(() => {
    listRef.current?.scrollToTop({ animated: false });
  }, [activeTab, isSearching]);

  useEffect(() => onMarketsCollapsed(() => listRef.current?.scrollToTop({ animated: false })), []);

  useTabPressScrollToTop(listRef);

  return (
    <View className="flex-1">
      {isSearching ? (
        <SearchInput value={term} onChangeText={setTerm} onCancel={closeSearch} autoFocus />
      ) : (
        <>
          <MarketHeader onSearchPress={openSearch} />
          <MarketTabs value={tab} onChange={setTab} />
        </>
      )}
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
          <FavoritesList coins={coins} onPressCoin={onPressCoin} refresh={refresh} isRefreshing={isRefreshing} />
        )
      ) : (
        <FlashList
          ref={listRef}
          data={listCoins}
          keyExtractor={coinKeyExtractor}
          renderItem={renderItem}
          onEndReached={paginate}
          onEndReachedThreshold={0.5}
          maintainVisibleContentPosition={{ disabled: true }}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onRefresh={refresh}
          refreshing={isRefreshing}
          ListFooterComponent={
            isFetchingMore && !isSearching ? (
              <ActivityIndicator style={{ marginVertical: 16 }} accessible accessibilityLabel="Carregando mais moedas" />
            ) : null
          }
        />
      )}
    </View>
  );
}
