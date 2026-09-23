import { useAllCoins } from "@/hooks/useAllCoins";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import CoinCard from "@/components/ui/Coincard";

export default function Market() {
const { coins, isLoading, isError, refetch, loadMore, isFetchingMore } = useAllCoins();

  if (isLoading) return <ActivityIndicator />;
  if (isError) return <Text onPress={() => refetch()}>Erro. Toque para tentar de novo.</Text>;

  return (
    <FlatList
      data={coins}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CoinCard coin={item} onPress={() => {}} />}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
    />
  );
}
