import { CHART_RANGES } from "@/constants/chart";
import type { ChartRange } from "@/types/coin";
import { tabPressHaptic } from "@/utils/haptics";
import { Pressable, Text, View } from "react-native";

type ChartRangeFilterProps = {
  value: ChartRange;
  onChange: (range: ChartRange) => void;
  /** Periodos que nao dao pra abrir agora (offline e sem cache). Vazio no caminho normal. */
  unavailable?: ChartRange[];
};

const ChartRangeFilter = ({ value, onChange, unavailable = [] }: ChartRangeFilterProps) => {
  const handlePress = (range: ChartRange) => {
    if (range === value) return;
    tabPressHaptic();
    onChange(range);
  };

  return (
    <View className="flex-row justify-between px-4 py-3">
      {CHART_RANGES.map((range) => {
        const active = range.key === value;
        // O periodo ativo nunca e desabilitado: ele ja esta na tela (com o proprio fallback, se for
        // o caso) e apaga-lo faria o botao selecionado parecer quebrado.
        const disabled = !active && unavailable.includes(range.key);
        return (
          <Pressable
            key={range.key}
            onPress={() => handlePress(range.key)}
            disabled={disabled}
            hitSlop={4}
            accessibilityState={{ selected: active, disabled }}
            className={`rounded-full border px-3 py-1.5 active:opacity-70 ${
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
