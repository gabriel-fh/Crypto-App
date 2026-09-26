import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { coinKeyExtractor, renderCoinItem } from "@/components/ui/Coincard";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs from "@/components/market/MarketTabs";
import { useMarketsList } from "@/hooks/useMarketsList";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import type { MarketTab } from "@/types/market";
import type { Coin } from "@/types/coin";
import { FlashList, type FlashListRef } from "@shopify/flash-list";

const contentContainerStyle = { paddingVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");

  const { coins, isLoading, isError, refetch, loadMore, isFetchingMore } = useMarketsList(tab);

  const listRef = useRef<FlashListRef<Coin>>(null);

  useEffect(() => {
    listRef.current?.scrollToTop({ animated: false });
  }, [tab]);

  useTabPressScrollToTop(listRef);

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <MarketHeader />
      <MarketTabs value={tab} onChange={setTab} />
      {isLoading ? (
        <ActivityIndicator style={{ marginVertical: 16 }} />
      ) : isError && coins.length === 0 ? (
        <Text onPress={() => refetch()}>Erro. Toque para tentar de novo.</Text>
      ) : (
        <FlashList
          ref={listRef}
          data={coins}
          keyExtractor={coinKeyExtractor}
          renderItem={renderCoinItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          maintainVisibleContentPosition={{ disabled: true }}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={contentContainerStyle}
          ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
        />
      )}
    </SafeAreaView>
  );
}
