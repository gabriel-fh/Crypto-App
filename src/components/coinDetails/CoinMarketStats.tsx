import { colors } from "@/theme/colors";
import { formatCompact, formatCompactCurrency } from "@/utils/format";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Fontisto from "@expo/vector-icons/Fontisto";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

export type MarketStats = {
  marketCap?: number | null;
  volume?: number | null;
  circulatingSupply?: number | null;
  rank?: number | null;
};

type CoinMarketStatsProps = MarketStats & {
  compare?: MarketStats;
  names?: [string, string];
};

type StatRowProps = {
  icon: ReactNode;
  label: string;
  value: string;
  compareValue?: string;
  names?: [string, string];
};

const EMPTY_VALUE = "-";
const ICON_SIZE = 20;

const toCurrency = (value?: number | null) => (value != null ? formatCompactCurrency(value) : EMPTY_VALUE);
const toCount = (value?: number | null) => (value != null ? formatCompact(value) : EMPTY_VALUE);
const toRank = (value?: number | null) => (value != null ? `#${value}` : EMPTY_VALUE);

const StatRow = ({ icon, label, value, compareValue, names }: StatRowProps) => {
  const spoken =
    compareValue != null && names
      ? `${label}: ${names[0]} ${value}, ${names[1]} ${compareValue}`
      : `${label}: ${value}`;

  return (
    <View className="flex-row items-center gap-3 py-3" accessible accessibilityLabel={spoken}>
      <View className="w-6 items-center">{icon}</View>
      <Text className="min-w-0 shrink font-medium text-base text-ink-muted" numberOfLines={1}>
        {label}
      </Text>

      <View className="flex-1" />

      {compareValue != null ? (
        <View className="shrink-0 flex-row items-baseline gap-1.5">
          <Text className="font-medium text-[13px] text-primary" numberOfLines={1}>
            {value}
          </Text>
          <Text className="font-medium text-[13px] text-ink-soft">X</Text>
          <Text className="font-medium text-[13px] text-up-accent" numberOfLines={1}>
            {compareValue}
          </Text>
        </View>
      ) : (
        <Text className="shrink-0 font-medium text-base text-ink" numberOfLines={1}>
          {value}
        </Text>
      )}
    </View>
  );
};

const CoinMarketStats = ({ marketCap, volume, circulatingSupply, rank, compare, names }: CoinMarketStatsProps) => {
  const iconColor = compare ? colors.ink.soft : colors.primary.DEFAULT;

  return (
    <View className="px-4 pb-3 pt-4">
      <Text className="mb-1 font-semibold text-xl text-ink" accessibilityRole="header">
        Market Stats
      </Text>

      <StatRow
        icon={<MaterialCommunityIcons name="chart-line" size={ICON_SIZE} color={iconColor} />}
        label="Market Cap"
        value={toCurrency(marketCap)}
        compareValue={compare && toCurrency(compare.marketCap)}
        names={names}
      />
      <StatRow
        icon={<Ionicons name="bar-chart-sharp" size={ICON_SIZE} color={iconColor} />}
        label="Volume"
        value={toCurrency(volume)}
        compareValue={compare && toCurrency(compare.volume)}
        names={names}
      />
      <StatRow
        icon={<FontAwesome5 name="chart-pie" size={ICON_SIZE} color={iconColor} />}
        label="Supply Circulante"
        value={toCount(circulatingSupply)}
        compareValue={compare && toCount(compare.circulatingSupply)}
        names={names}
      />
      <StatRow
        icon={<Fontisto name="asterisk" size={ICON_SIZE} color={iconColor} />}
        label="Popularidade"
        value={toRank(rank)}
        compareValue={compare && toRank(compare.rank)}
        names={names}
      />
    </View>
  );
};

export default CoinMarketStats;
