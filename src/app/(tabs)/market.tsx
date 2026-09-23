import { useAllCoins, useGainers, useLosers } from "@/hooks/useMarketsList";
import { ActivityIndicator, FlatList, Text } from "react-native";
import CoinCard from "@/components/ui/Coincard";
import { SafeAreaView } from "react-native-safe-area-context";
import MarketHeader from "@/components/market/MarketHeader";
import MarketTabs, { MarketTab } from "@/components/market/MarketTabs";
import { useState } from "react";

export default function Market() {
  const [tab, setTab] = useState<MarketTab>("all");

  const all = useAllCoins(tab === "all" || tab === "favorites");
  const gainers = useGainers(tab === "gainers");
  const losers = useLosers(tab === "losers");

  const list = tab === "gainers" ? gainers : tab === "losers" ? losers : all;
  const { coins, isLoading, isError, refetch, loadMore, isFetchingMore } = list;

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <MarketHeader />
      <MarketTabs value={tab} onChange={setTab} />
      {isLoading ? (
        <ActivityIndicator style={{ marginVertical: 16 }} />
      ) : isError ? (
        <Text onPress={() => refetch()}>Erro. Toque para tentar de novo.</Text>
      ) : (
        <FlatList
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
