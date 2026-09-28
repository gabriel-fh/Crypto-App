import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, TouchableOpacity, View } from "react-native";
import { colors } from "@/theme/colors";
import { useGoBack } from "@/hooks/useGoBack";

type ConverterHeaderProps = {
  symbol: string;
  onSelectCoin?: () => void;
};

const ConverterHeader = ({ symbol, onSelectCoin }: ConverterHeaderProps) => {
  const goBack = useGoBack("/(tabs)");

  return (
    <View className="flex-row items-center gap-2.5 bg-background px-2 pb-2 pt-4">
      <TouchableOpacity
        onPress={goBack}
        activeOpacity={0.7}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <MaterialCommunityIcons name="chevron-left" size={26} color={colors.ink.DEFAULT} />
      </TouchableOpacity>

      <Text className="flex-1 font-semibold text-lg text-ink" accessibilityRole="header">
        Conversor
      </Text>

      <TouchableOpacity
        onPress={onSelectCoin}
        disabled={!onSelectCoin}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Moeda de destino: ${symbol}`}
        accessibilityHint="Escolhe a moeda para a conversão"
        className="min-w-[92px] shrink-0 flex-row items-center justify-between gap-2 rounded-lg border border-outline bg-surface px-3 py-1.5"
      >
        <Text className="font-medium text-sm text-ink-muted" numberOfLines={1}>
          {symbol}
        </Text>
        <MaterialCommunityIcons
          name="menu-down"
          size={20}
          color={colors.ink.muted}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </TouchableOpacity>
    </View>
  );
};

export default ConverterHeader;
