import { Text, TouchableOpacity, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useGlobalMarket } from "@/hooks/useGetGlobalMarket";
import { colors } from "@/theme/colors";

type MarketHeaderProps = {
  onSearchPress?: () => void;
};

const MarketHeader = ({ onSearchPress }: MarketHeaderProps) => {
  const { globalMarket, isLoading } = useGlobalMarket();

  const change = globalMarket?.market_cap_change_percentage_24h_usd;
  const isUp = (change ?? 0) >= 0;
  const label = isUp ? "Mercado em alta" : "Mercado em baixa";
  const formatted = change != null ? `${isUp ? "+" : "-"}${Math.abs(change).toFixed(2)}%` : "";
  const headerLabel = isLoading
    ? "Carregando mercado"
    : [label, change != null ? `${Math.abs(change).toFixed(2)}% nas últimas 24 horas` : null]
        .filter(Boolean)
        .join(", ");

  return (
    <View className="flex-row items-center justify-between bg-background px-4 pb-1 pt-4">
      <View className="mr-3 min-w-0 flex-1">
        <Text
          className="font-semibold text-2xl text-ink"
          numberOfLines={1}
          accessibilityRole="header"
          accessibilityLabel={headerLabel}
          accessibilityLiveRegion="polite"
        >
          {isLoading ? "Carregando mercado..." : label}
          {!isLoading && change != null && (
            <Text className={isUp ? "font-semibold text-xl text-up" : "font-semibold text-xl text-down"}>
              {" "}
              {formatted}
            </Text>
          )}
        </Text>
        <Text className="mt-1 font-medium text-sm text-ink-muted" importantForAccessibility="no">
          Nas últimas 24 horas
        </Text>
      </View>

      <TouchableOpacity
        onPress={onSearchPress}
        activeOpacity={0.7}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Buscar moedas"
      >
        <Feather name="search" size={24} color={colors.ink.muted} />
      </TouchableOpacity>
    </View>
  );
};

export default MarketHeader;
