import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import MarketContent, { type MarketList } from "@/components/market/MarketContent";
import MarketHeader from "@/components/market/MarketHeader";
import MarketSortControl from "@/components/market/MarketSortControl";
import MarketTabs from "@/components/market/MarketTabs";
import Coincard from "@/components/ui/Coincard";
import SearchInput from "@/components/ui/SearchInput";
import { DATA_STALE_TIME, MARKETS_STALE_TIME } from "@/constants/api";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useFavoriteCoins } from "@/hooks/useFavoriteCoins";
import { useGlobalMarket } from "@/hooks/useGetGlobalMarket";
import { useMarketSearch } from "@/hooks/useMarketSearch";
import { useMarketsList } from "@/hooks/useMarketsList";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useSearchMode } from "@/hooks/useSearchMode";
import { useSearchResultAnnouncement } from "@/hooks/useSearchResultAnnouncement";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import { onMarketsCollapsed } from "@/service/query-client";
import type { Coin } from "@/types/coin";
import type { MarketSort, MarketTab } from "@/types/market";
import { oldestTimestamp } from "@/utils/dataAge";
import type { FlashListRef } from "@shopify/flash-list";

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");
  const [sort, setSort] = useState<MarketSort>("default");
  const { isSearching, term, setTerm, openSearch, closeSearch, clearTerm } = useSearchMode();

  // A busca corre sobre a lista inteira, e não sobre o recorte da aba aberta.
  const activeTab = isSearching ? "all" : tab;
  const isFavorites = activeTab === "favorites";

  const market = useMarketsList(activeTab, sort);
  const marketRefresh = useMarketsRefresh();
  const favorites = useFavoriteCoins();

  const { refetch: refreshGlobal, isRefreshing: isRefreshingGlobal, updatedAt: globalUpdatedAt } = useGlobalMarket();

  const { coins, state } = isFavorites ? favorites : market;
  const { refresh: refreshCoins, isRefreshing: isRefreshingCoins } = isFavorites ? favorites : marketRefresh;
  const { loadMore, isFetchingMore } = market;

  const { listCoins, hasTerm, isRemoteLoading, isEmptySearch } = useMarketSearch(coins, { isSearching, term });

  // Paginar com a lista reordenada injetaria moedas no meio do que já está na tela.
  const paginate = isSearching || sort !== "default" ? undefined : loadMore;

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

  useEffect(() => {
    listRef.current?.scrollToTop({ animated: false });
  }, [activeTab, isSearching, term, sort]);

  useSearchResultAnnouncement({ isSearching, hasTerm, isRemoteLoading, term, count: listCoins.length });

  useEffect(() => onMarketsCollapsed(() => listRef.current?.scrollToTop({ animated: false })), []);

  useTabPressScrollToTop(listRef);

  const list: MarketList = {
    listRef,
    coins: isFavorites ? coins : listCoins,
    renderItem,
    onPressCoin,
    paginate,
    isLoadingMore: isFetchingMore && !isSearching,
    refresh,
    isRefreshing,
  };

  return (
    <View className="flex-1">
      {isSearching ? (
        <SearchInput value={term} onChangeText={setTerm} onCancel={closeSearch} autoFocus />
      ) : (
        <>
          <MarketHeader onSearchPress={openSearch} />
          <MarketTabs
            value={tab}
            onChange={setTab}
            action={isFavorites ? null : <MarketSortControl value={sort} onChange={setSort} />}
          />
        </>
      )}
      <MarketContent
        state={state}
        isRemoteLoading={isRemoteLoading}
        isEmptySearch={isEmptySearch}
        isFavorites={isFavorites}
        term={term}
        list={list}
        onClearTerm={clearTerm}
        onShowAllCoins={showAllCoins}
      />
    </View>
  );
}
