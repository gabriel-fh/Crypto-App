import { CHART_RANGES } from "@/constants/chart";
import type { ChartRange } from "@/types/coin";
import { tabPressHaptic } from "@/utils/haptics";
import { Pressable, Text, View } from "react-native";

type ChartRangeFilterProps = {
  value: ChartRange;
  onChange: (range: ChartRange) => void;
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
