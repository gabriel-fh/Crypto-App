import { colors } from "@/theme/colors";
import { formatCurrency, formatPercent } from "@/utils/format";
import type { Coin } from "@/types/coin";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { cssInterop } from "nativewind";
import { Text, TouchableOpacity, View } from "react-native";
import { Sparkline } from "../home/Sparkline";
import { memo } from "react";

cssInterop(Image, { className: "style" });

type CoincardProps = {
  coin: Coin;
};

const EMPTY_SPARKLINE: number[] = [];

const Coincard = ({ coin }: CoincardProps) => {
  const change = coin.price_change_percentage_24h;
  const isUp = (change ?? 0) >= 0;
  const router = useRouter();

  const onPress = () => {
    router.push({ pathname: "/coinDetails/[id]", params: { id: coin.id } });
  };

  const changeLabel =
    change === null ? "variação indisponível" : `${isUp ? "alta" : "queda"} de ${formatPercent(Math.abs(change))} em 24 horas`;

  const label = `${coin.name}, ${coin.symbol.toUpperCase()}, ${formatCurrency(coin.current_price)}, ${changeLabel}`;

  return (
    <View className="px-4">
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Abre o detalhamento da moeda"
        className="flex-row items-center gap-2.5 rounded-2xl bg-surface px-4 py-[22px] shadow-md"
      >
        <Image
          source={{ uri: coin.image }}
          className="h-12 w-12 rounded-full"
          contentFit="contain"
          cachePolicy="disk"
          transition={150}
        />

        <View className="min-w-0 flex-1">
          <Text className="font-semibold text-base leading-tight text-ink" numberOfLines={1}>
            {coin.name}
          </Text>
          <Text className="mt-0.5 font-medium text-[13px] text-ink-muted">{coin.symbol.toUpperCase()}</Text>
        </View>

        <Sparkline
          data={coin.sparkline ?? EMPTY_SPARKLINE}
          color={isUp ? colors.up.DEFAULT : colors.down.DEFAULT}
          width={60}
          height={37}
        />

        <View className="shrink-0 items-end">
          <Text className="font-semibold text-[15px] leading-tight text-ink-soft" numberOfLines={1}>
            {formatCurrency(coin.current_price)}
          </Text>
          {change !== null && (
            <Text className={`mt-0.5 font-medium text-[13px] ${isUp ? "text-up" : "text-down"}`}>
              {isUp ? "+" : ""}
              {change.toFixed(2)}%
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

const MemoizedCoincard = memo(Coincard);

export default MemoizedCoincard;

export const coinKeyExtractor = (coin: Coin) => coin.id;

export const renderCoinItem = ({ item }: { item: Coin }) => <MemoizedCoincard coin={item} />;
