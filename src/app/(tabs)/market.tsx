import { useAllCoins } from "@/hooks/useAllCoins";
import { ActivityIndicator, FlatList, Text } from "react-native";
import CoinCard from "@/components/ui/Coincard";
import { SafeAreaView } from "react-native-safe-area-context";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs, { MarketTab } from "@/components/market/MarketTabs";
import { useState } from "react";

export default function Market() {
  const { coins, isLoading, isError, refetch, loadMore, isFetchingMore } = useAllCoins();
  const [tab, setTab] = useState<MarketTab>("all");

  if (isLoading) return <ActivityIndicator />;
  if (isError) return <Text onPress={() => refetch()}>Erro. Toque para tentar de novo.</Text>;

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <MarketHeader />
      <MarketTabs value={tab} onChange={setTab} />
      <FlatList
        data={coins}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CoinCard coin={item} onPress={() => {}} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        contentContainerClassName="gap-3 py-4"
        ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
      />
    </SafeAreaView>
  );
}
