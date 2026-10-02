import { memo, useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import { colors } from "@/theme/colors";
import type { Coin } from "@/types/coin";
import { formatCurrency, formatPercent } from "@/utils/format";
import { Sparkline } from "../home/Sparkline";

cssInterop(Image, { className: "style" });

type CoincardProps = {
  coin: Coin;
  onPress?: (coin: Coin) => void;
  onLongPress?: () => void;
  pressHint?: string;
  draggable?: boolean;
};

const EMPTY_SPARKLINE: number[] = [];

const Coincard = ({
  coin,
  onPress,
  onLongPress,
  pressHint = "Abre o detalhamento da moeda",
  draggable = false,
}: CoincardProps) => {
  const change = coin.price_change_percentage_24h;
  const isUp = (change ?? 0) >= 0;

  const handlePress = useCallback(() => {
    onPress?.(coin);
  }, [onPress, coin]);

  const changeLabel =
    change === null
      ? "variação indisponível"
      : `${isUp ? "alta" : "queda"} de ${formatPercent(Math.abs(change))} em 24 horas`;

  const label = `${coin.name}, ${coin.symbol.toUpperCase()}, ${formatCurrency(coin.current_price)}, ${changeLabel}`;

  const hint = [onPress ? pressHint : "", onLongPress ? "Pressione e arraste para reordenar" : ""]
    .filter(Boolean)
    .join(". ");

  return (
    <View className={draggable ? "px-4 pb-3" : "px-4"}>
      <TouchableOpacity
        onPress={handlePress}
        onLongPress={onLongPress}
        disabled={!onPress && !onLongPress}
        activeOpacity={0.7}
        accessible
        accessibilityRole={onPress ? "button" : "text"}
        accessibilityLabel={label}
        accessibilityHint={hint || undefined}
        className="flex-row items-center gap-2.5 rounded-2xl bg-surface px-4 py-[22px] shadow-md"
      >
        {draggable && (
          <MaterialCommunityIcons
            name="dots-grid"
            size={24}
            color={colors.ink.subtle}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        )}

        <Image
          source={{ uri: coin.image }}
          className="h-12 w-12 rounded-full"
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={draggable ? 0 : 150}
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
