import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function CoinDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View className="flex-1 items-center justify-center">
      <Text className="font-sans text-ink">Detalhes da moeda {id}</Text>
    </View>
  );
}
