import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, ActivityIndicator, View } from "react-native";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import FavoritesList from "@/components/market/FavoritesList";
import MarketHeader from "@/components/market/MarketHeader";
import MarketSortControl from "@/components/market/MarketSortControl";
import MarketTabs from "@/components/market/MarketTabs";
import Coincard, { coinKeyExtractor } from "@/components/ui/Coincard";
import SearchInput from "@/components/ui/SearchInput";
import StateMessage, { QueryStateMessage } from "@/components/ui/StateMessage";
import { DATA_STALE_TIME, MARKETS_STALE_TIME } from "@/constants/api";
import { useAutoRefreshOnFocus } from "@/hooks/useAutoRefreshOnFocus";
import { useFavoriteCoins } from "@/hooks/useFavoriteCoins";
import { useGlobalMarket } from "@/hooks/useGetGlobalMarket";
import { useMarketSearch } from "@/hooks/useMarketSearch";
import { useMarketsList } from "@/hooks/useMarketsList";
import { useMarketsRefresh } from "@/hooks/useMarketsRefresh";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useSearchMode } from "@/hooks/useSearchMode";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import { onMarketsCollapsed } from "@/service/query-client";
import { colors } from "@/theme/colors";
import type { Coin } from "@/types/coin";
import type { MarketSort, MarketTab } from "@/types/market";
import { oldestTimestamp } from "@/utils/dataAge";

const contentContainerStyle = { paddingVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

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

  // O leitor de tela não tem como perceber a lista encolhendo, mas anunciar a cada
  // tecla atropelaria a digitação, o aviso sai quando o termo para de mudar
  useEffect(() => {
    if (!isSearching || !hasTerm || isRemoteLoading) return;

    const timer = setTimeout(() => {
      const count = listCoins.length;
      AccessibilityInfo.announceForAccessibility(
        count === 0
          ? "Nenhuma moeda encontrada"
          : `${count} ${count === 1 ? "moeda encontrada" : "moedas encontradas"}`,
      );
    }, 600);

    return () => clearTimeout(timer);
  }, [isSearching, hasTerm, isRemoteLoading, term, listCoins.length]);

  useEffect(() => onMarketsCollapsed(() => listRef.current?.scrollToTop({ animated: false })), []);

  useTabPressScrollToTop(listRef);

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
      ) : isRemoteLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            color={colors.primary.DEFAULT}
            accessibilityLabel="Buscando moedas"
            accessibilityLiveRegion="polite"
          />
        </View>
      ) : isEmptySearch ? (
        <StateMessage
          icon="search"
          title="Nenhuma moeda encontrada"
          description={`Nada corresponde a "${term.trim()}". Confira a grafia ou busque pelo símbolo, como BTC.`}
          actionLabel="Limpar busca"
          onAction={clearTerm}
        />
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
              <ActivityIndicator
                style={{ marginVertical: 16 }}
                accessible
                accessibilityLabel="Carregando mais moedas"
              />
            ) : null
          }
        />
      )}
    </View>
  );
}
