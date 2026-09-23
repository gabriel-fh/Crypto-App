import Coincard from "@/components/ui/Coincard";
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
    <View className="flex-1 px-4">
      <FlatList
        data={data}
        keyExtractor={(coin) => coin.id}
        contentContainerClassName="gap-3 py-4"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Coincard coin={item} onPress={() => {}} />
        )}
      />
    </View>
  );
}
