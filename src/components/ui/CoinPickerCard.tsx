import { Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import { colors } from "@/theme/colors";
import type { Coin } from "@/types/coin";
import { formatCurrency } from "@/utils/format";

cssInterop(Image, { className: "style" });

type CoinPickerCardProps = {
  coin: Coin;
  isSelected?: boolean;
  onPress: (coin: Coin) => void;
};

const CoinPickerCard = ({ coin, isSelected = false, onPress }: CoinPickerCardProps) => (
  <TouchableOpacity
    onPress={() => onPress(coin)}
    activeOpacity={0.7}
    accessibilityRole="button"
    accessibilityState={{ selected: isSelected }}
    accessibilityLabel={`${coin.name}, ${coin.symbol.toUpperCase()}, ${formatCurrency(coin.current_price)}`}
    className="flex-row items-center gap-3 px-4 py-3"
  >
    <Image
      source={{ uri: coin.image }}
      className="h-9 w-9 rounded-full"
      contentFit="contain"
      cachePolicy="memory-disk"
    />

    <View className="min-w-0 flex-1">
      <Text className="font-semibold text-[15px] text-ink" numberOfLines={1}>
        {coin.name}
      </Text>
      <Text className="mt-0.5 font-medium text-[13px] text-ink-muted">{coin.symbol.toUpperCase()}</Text>
    </View>

    <Text className="shrink-0 font-medium text-[13px] text-ink-muted">{formatCurrency(coin.current_price)}</Text>

    {isSelected && <MaterialCommunityIcons name="check" size={20} color={colors.primary.DEFAULT} />}
  </TouchableOpacity>
);

export default CoinPickerCard;
