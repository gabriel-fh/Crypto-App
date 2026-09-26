import { coinKeyExtractor, renderCoinItem } from "@/components/ui/Coincard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useTabPressScrollToTop } from "@/hooks/useTabPressScrollToTop";
import { useTopGainers } from "@/hooks/useTopGainers";
import { useRef } from "react";
import { Text, View, FlatList, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Coin } from "@/types/coin";

export default function Index() {
  const { data, isLoading, isError, error } = useTopGainers();

  const listRef = useRef<FlatList<Coin>>(null);

  useTabPressScrollToTop(listRef);

  if (isLoading) {
    return (
      <View>
        <ActivityIndicator />
      </View>
    );
  }

  if (isError && !data) {
    return (
      <View>
        <Text>Error: {error.message}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <ScreenHeader title="Moedas em Alta" />

      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={coinKeyExtractor}
        contentContainerClassName="gap-3 py-4"
        showsVerticalScrollIndicator={false}
        renderItem={renderCoinItem}
      />
    </SafeAreaView>
  );
}
