import { useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { coinKeyExtractor, renderCoinItem } from "@/components/ui/Coincard";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs from "@/components/market/MarketTabs";
import { useMarketsList } from "@/hooks/useMarketsList";
import type { MarketTab } from "@/types/market";
import { FlashList } from "@shopify/flash-list";

const contentContainerStyle = { paddingVertical: 16 };

const ItemSeparator = () => <View className="h-3" />;

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");

  const { coins, isLoading, isError, refetch, loadMore, isFetchingMore } = useMarketsList(tab);

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <MarketHeader />
      <MarketTabs value={tab} onChange={setTab} />
      {isLoading ? (
        <ActivityIndicator style={{ marginVertical: 16 }} />
      ) : isError ? (
        <Text onPress={() => refetch()}>Erro. Toque para tentar de novo.</Text>
      ) : (
        <FlashList
          data={coins}
          keyExtractor={coinKeyExtractor}
          renderItem={renderCoinItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={contentContainerStyle}
          ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
        />
      )}
    </SafeAreaView>
  );
}
