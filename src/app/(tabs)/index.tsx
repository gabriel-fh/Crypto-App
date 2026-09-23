import Coincard from "@/components/ui/Coincard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useTopGainers } from "@/hooks/useTopGainers";
import { Text, View, FlatList, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
    <SafeAreaView edges={["top"]} className="flex-1">
      <ScreenHeader title="Moedas em Alta" />

      <FlatList
        data={data}
        keyExtractor={(coin) => coin.id}
        contentContainerClassName="gap-3 py-4"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <Coincard coin={item} onPress={() => {}} />}
      />
    </SafeAreaView>
  );
}
