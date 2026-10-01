import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import { Text, View } from "react-native";
import { formatCurrency } from "@/utils/format";

cssInterop(Image, { className: "style" });

export type CompareCoin = {
  name: string;
  symbol: string;
  image: string;
  price?: number | null;
};

type CompareSummaryProps = {
  base: CompareCoin;
  target: CompareCoin;
};

type CompareRowProps = {
  coin: CompareCoin;
  colorClass: string;
};

const CompareRow = ({ coin, colorClass }: CompareRowProps) => {
  const symbol = coin.symbol.toUpperCase();
  const price = coin.price != null ? formatCurrency(coin.price) : null;

  return (
    <View
      className="flex-row items-center gap-2 py-1.5"
      accessible
      accessibilityLabel={[coin.name, symbol, price].filter(Boolean).join(", ")}
    >
      <Image
        source={{ uri: coin.image }}
        className="h-7 w-7 shrink-0 rounded-full"
        contentFit="contain"
        cachePolicy="memory-disk"
        transition={150}
      />

      <View className="min-w-0 flex-1 flex-row items-baseline gap-1.5">
        <Text className="shrink font-semibold text-[17px] text-ink" numberOfLines={1}>
          {coin.name}
        </Text>
        <Text className="max-w-[88px] shrink-0 font-medium text-[13px] text-ink-muted" numberOfLines={1}>
          ({symbol})
        </Text>
      </View>

      {price != null ? (
        <Text className={`shrink-0 font-semibold text-2xl ${colorClass}`} numberOfLines={1}>
          {price}
        </Text>
      ) : (
        <View className="h-7 w-36 shrink-0 rounded-md bg-outline" />
      )}
    </View>
  );
};

const CompareSummary = ({ base, target }: CompareSummaryProps) => (
  <View className="px-4 pb-2 pt-1">
    <CompareRow coin={base} colorClass="text-primary" />
    <CompareRow coin={target} colorClass="text-up-accent" />
  </View>
);

export default CompareSummary;
