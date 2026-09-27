import { colors } from "@/theme/colors";
import { formatCompact, formatCompactCurrency } from "@/utils/format";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Fontisto from "@expo/vector-icons/Fontisto";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

type CoinMarketStatsProps = {
  marketCap?: number | null;
  volume?: number | null;
  circulatingSupply?: number | null;
  rank?: number | null;
};

type StatRowProps = {
  icon: ReactNode;
  label: string;
  value: string;
};

const EMPTY_VALUE = "-";
const ICON_SIZE = 20;
const ICON_COLOR = colors.primary.DEFAULT;

const StatRow = ({ icon, label, value }: StatRowProps) => (
  <View className="flex-row items-center gap-3 py-3" accessible accessibilityLabel={`${label}: ${value}`}>
    <View className="w-6 items-center">{icon}</View>
    <Text className="flex-1 text-base font-medium text-ink-muted" numberOfLines={1}>
      {label}
    </Text>
    <Text className="font-medium text-base text-ink" numberOfLines={1}>
      {value}
    </Text>
  </View>
);

const CoinMarketStats = ({ marketCap, volume, circulatingSupply, rank }: CoinMarketStatsProps) => (
  <View className="px-4 pb-6 pt-4">
    <Text className="mb-1 font-semibold text-xl text-ink" accessibilityRole="header">
      Market Stats
    </Text>

    <StatRow
      icon={<MaterialCommunityIcons name="chart-line" size={ICON_SIZE} color={ICON_COLOR} />}
      label="Market Cap"
      value={marketCap != null ? formatCompactCurrency(marketCap) : EMPTY_VALUE}
    />
    <StatRow
      icon={<Ionicons name="bar-chart-sharp" size={ICON_SIZE} color={ICON_COLOR} />}
      label="Volume"
      value={volume != null ? formatCompactCurrency(volume) : EMPTY_VALUE}
    />
    <StatRow
      icon={<FontAwesome5 name="chart-pie" size={ICON_SIZE} color={ICON_COLOR} />}
      label="Supply Circulante"
      value={circulatingSupply != null ? formatCompact(circulatingSupply) : EMPTY_VALUE}
    />
    <StatRow
      icon={<Fontisto name="asterisk" size={ICON_SIZE} color={ICON_COLOR} />}
      label="Popularidade"
      value={rank != null ? `#${rank}` : EMPTY_VALUE}
    />
  </View>
);

export default CoinMarketStats;
