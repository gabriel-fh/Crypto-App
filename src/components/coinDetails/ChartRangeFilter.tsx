import type { ChartDays, ChartRange } from "@/types/coin";
import { tabPressHaptic } from "@/utils/haptics";
import { Pressable, Text, View } from "react-native";

type ChartRangeFilterProps = {
  value: ChartRange;
  onChange: (range: ChartRange) => void;
};

const CHART_RANGES: { key: ChartRange; label: string }[] = [
  { key: "24h", label: "24 H" },
  { key: "7d", label: "1 S" },
  { key: "30d", label: "1 M" },
  { key: "180d", label: "6 M" },
  { key: "1y", label: "1 A" },
  { key: "max", label: "Todo" },
];

export const CHART_RANGE_DAYS: Record<ChartRange, ChartDays> = {
  "24h": 1,
  "7d": 7,
  "30d": 30,
  "180d": 180,
  "1y": 365,
  // A chave Demo da CoinGecko limita o histórico a 365 dias.
  max: 365,
};

const ChartRangeFilter = ({ value, onChange }: ChartRangeFilterProps) => {
  const handlePress = (range: ChartRange) => {
    if (range === value) return;
    tabPressHaptic();
    onChange(range);
  };

  return (
    <View className="flex-row justify-between px-4 py-3">
      {CHART_RANGES.map((range) => {
        const active = range.key === value;
        return (
          <Pressable
            key={range.key}
            onPress={() => handlePress(range.key)}
            hitSlop={4}
            className={`rounded-full border px-3 py-1.5 active:opacity-70 ${
              active ? "border-primary bg-primary-subtle" : "border-outline bg-background"
            }`}
          >
            <Text
              numberOfLines={1}
              textBreakStrategy="simple"
              className={`font-semibold text-sm ${active ? "text-primary" : "text-ink-muted"}`}
            >
              {range.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default ChartRangeFilter;
