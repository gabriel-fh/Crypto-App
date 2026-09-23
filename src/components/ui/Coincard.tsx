import { View, Text, TouchableOpacity } from "react-native";
import type { Coin } from "@/types/coin";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";

cssInterop(Image, { className: "style" });

type CoincardProps = {
  coin: Coin;
  onPress: () => void;
};

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const Coincard = ({ coin, onPress }: CoincardProps) => {
  const change = coin.price_change_percentage_24h;
  const isUp = (change ?? 0) >= 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="flex-row items-center gap-3 rounded-2xl bg-surface px-4 py-4 shadow-md"
    >
      <Image
        source={{ uri: coin.image }}
        className="h-11 w-11 rounded-full"
        contentFit="contain"
        cachePolicy="disk"
        transition={150}
      />

      <View className="min-w-0 flex-1">
        <Text className="font-semibold text-base text-ink" numberOfLines={1}>
          {coin.name}
        </Text>
        <Text className="font-medium text-xs text-ink-muted">
          {coin.symbol.toUpperCase()}
        </Text>
      </View>

      <View className="h-8 w-16 shrink-0" />

      <View className="shrink-0 items-end">
        <Text className="font-semibold text-base text-ink-soft" numberOfLines={1}>
          {priceFormatter.format(coin.current_price)}
        </Text>
        {change !== null && (
          <Text
            className={`font-medium text-xs ${isUp ? "text-up" : "text-down"}`}
          >
            {isUp ? "+" : ""}
            {change.toFixed(2)}%
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default Coincard;
