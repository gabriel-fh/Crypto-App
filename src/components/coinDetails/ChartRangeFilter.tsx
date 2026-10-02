import { Pressable, Text, View } from "react-native";
import type { ChartRangeOption } from "@/constants/chart";
import type { ChartRange } from "@/types/coin";
import { tabPressHaptic } from "@/utils/haptics";

type ChartRangeFilterProps = {
  value: ChartRange;
  onChange: (range: ChartRange) => void;
  ranges: ChartRangeOption[];
  unavailable?: ChartRange[];
};

const ChartRangeFilter = ({ value, onChange, ranges, unavailable = [] }: ChartRangeFilterProps) => {
  const handlePress = (range: ChartRange) => {
    if (range === value) return;
    tabPressHaptic();
    onChange(range);
  };

  return (
    <View className="flex-row justify-between px-4 py-3" accessibilityRole="radiogroup">
      {ranges.map((range) => {
        const active = range.key === value;
        const disabled = !active && unavailable.includes(range.key);
        return (
          <Pressable
            key={range.key}
            onPress={() => handlePress(range.key)}
            disabled={disabled}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityLabel={range.spokenLabel}
            accessibilityHint={disabled ? "Indisponível sem internet" : undefined}
            accessibilityState={{ selected: active, disabled }}
            className={`rounded-full border px-2 py-1.5 active:opacity-70 ${
              active ? "border-primary bg-primary-subtle" : "border-outline bg-background"
            } ${disabled ? "opacity-40" : ""}`}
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
