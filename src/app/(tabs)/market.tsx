import { useState } from "react";
import { ActivityIndicator, FlatList, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CoinCard from "@/components/ui/Coincard";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs from "@/components/market/MarketTabs";
import { useMarketsList } from "@/hooks/useMarketsList";
import type { MarketTab } from "@/types/market";
import { FlashList } from "@shopify/flash-list";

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
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <CoinCard coin={item} onPress={() => {}} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          contentContainerClassName="gap-3 py-4"
          ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
        />
      )}
    </SafeAreaView>
  );
}
