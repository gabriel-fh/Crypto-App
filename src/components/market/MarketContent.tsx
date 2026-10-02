import type { ReactElement, RefObject } from "react";
import { ActivityIndicator, View } from "react-native";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import FavoritesList from "@/components/market/FavoritesList";
import { coinKeyExtractor } from "@/components/ui/Coincard";
import StateMessage, { QueryStateMessage } from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import type { Coin } from "@/types/coin";
import type { QueryState } from "@/utils/queryState";

export type MarketList = {
  listRef: RefObject<FlashListRef<Coin> | null>;
  coins: Coin[];
  renderItem: (info: { item: Coin }) => ReactElement;
  onPressCoin: (coin: Coin) => void;
  paginate?: () => void;
  isLoadingMore: boolean;
  refresh: () => void;
  isRefreshing: boolean;
};

type MarketContentProps = {
  state: QueryState;
  isRemoteLoading: boolean;
  isEmptySearch: boolean;
  isFavorites: boolean;
  term: string;
  list: MarketList;
  onClearTerm: () => void;
  onShowAllCoins: () => void;
};

const contentContainerStyle = { paddingVertical: 16 };

const footerStyle = { marginVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

const CenteredLoader = ({ label }: { label: string }) => (
  <View className="flex-1 items-center justify-center">
    <ActivityIndicator color={colors.primary.DEFAULT} accessibilityLabel={label} accessibilityLiveRegion="polite" />
  </View>
);

const MarketContent = ({
  state,
  isRemoteLoading,
  isEmptySearch,
  isFavorites,
  term,
  list,
  onClearTerm,
  onShowAllCoins,
}: MarketContentProps) => {
  const { listRef, coins, renderItem, onPressCoin, paginate, isLoadingMore, refresh, isRefreshing } = list;

  if (state === "loading") return <CenteredLoader label="Carregando as moedas" />;

  if (state !== "ok") return <QueryStateMessage state={state} onRetry={refresh} />;

  if (isRemoteLoading) return <CenteredLoader label="Buscando moedas" />;

  if (isEmptySearch)
    return (
      <StateMessage
        icon="search"
        title="Nenhuma moeda encontrada"
        description={`Nada corresponde a "${term.trim()}". Confira a grafia ou busque pelo símbolo, como BTC.`}
        actionLabel="Limpar busca"
        onAction={onClearTerm}
      />
    );

  if (isFavorites) {
    if (coins.length === 0)
      return (
        <StateMessage
          icon="star"
          title="Nenhum favorito adicionado"
          description="Toque na estrela no detalhamento de uma moeda para acompanhá-la por aqui."
          actionLabel="Ver mercado"
          onAction={onShowAllCoins}
        />
      );

    return <FavoritesList coins={coins} onPressCoin={onPressCoin} refresh={refresh} isRefreshing={isRefreshing} />;
  }

  return (
    <FlashList
      ref={listRef}
      data={coins}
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
        isLoadingMore ? (
          <ActivityIndicator style={footerStyle} accessible accessibilityLabel="Carregando mais moedas" />
        ) : null
      }
    />
  );
};

export default MarketContent;
