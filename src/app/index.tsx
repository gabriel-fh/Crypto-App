import { Text, View, FlatList, ActivityIndicator } from "react-native";
import { useCoinsMarkets } from "@/service/queries/coins.queries";

export default function Index() {
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useCoinsMarkets();

  if (isLoading) {
    return (
      <View>
        <ActivityIndicator />
      </View>
    );
  }

  if (isError) {
    return (
      <View>
        <Text>Erro ao buscar moedas: {String(error)}</Text>
      </View>
    );
  }

  const coins = data?.pages.flat() ?? [];

  return (
    <View>
      <FlatList
        data={coins}
        keyExtractor={(coin) => coin.id}
        renderItem={({ item }) => (
          <Text>
            {item.market_cap_rank} - {item.name} - {item.current_price}
          </Text>
        )}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={isFetchingNextPage ? <ActivityIndicator /> : null}
      />
    </View>
  );
}
