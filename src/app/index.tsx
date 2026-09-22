import { useTopGainers } from "@/hooks/useTopGainers";
import { Text, View, FlatList, ActivityIndicator } from "react-native";

export default function Index() {
  const { data, isLoading, isError, error } = useTopGainers();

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
        <Text>Error: {error.message}</Text>
      </View>
    );
  }

  console.log("Top Gainers:", data);

  return (
    <View>
      <FlatList
        data={data}
        keyExtractor={(coin) => coin.id}
        renderItem={({ item }) => (
          <Text>
            {item.market_cap_rank} - {item.name} - {item.current_price}
          </Text>
        )}
      />
    </View>
  );
}
