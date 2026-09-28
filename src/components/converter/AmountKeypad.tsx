import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, Text, View } from "react-native";
import { colors } from "@/theme/colors";

export const DECIMAL_KEY = ",";
export const BACKSPACE_KEY = "backspace";

const KEY_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [DECIMAL_KEY, "0", BACKSPACE_KEY],
] as const;

export type KeypadKey = (typeof KEY_ROWS)[number][number];

const SPOKEN_LABELS: Partial<Record<KeypadKey, string>> = {
  [DECIMAL_KEY]: "vírgula",
  [BACKSPACE_KEY]: "apagar",
};

type AmountKeypadProps = {
  onKeyPress?: (key: KeypadKey) => void;
};

const AmountKeypad = ({ onKeyPress }: AmountKeypadProps) => (
  <View className="pb-2">
    {KEY_ROWS.map((row) => (
      <View key={row.join("")} className="flex-row">
        {row.map((key) => (
          <Pressable
            key={key}
            onPress={() => onKeyPress?.(key)}
            accessibilityRole="button"
            accessibilityLabel={SPOKEN_LABELS[key] ?? key}
            className="flex-1 items-center justify-center py-[18px] active:opacity-40"
          >
            {key === BACKSPACE_KEY ? (
              <MaterialCommunityIcons name="backspace-outline" size={26} color={colors.ink.soft} />
            ) : (
              <Text className="font-semibold text-2xl leading-none text-ink-soft">{key}</Text>
            )}
          </Pressable>
        ))}
      </View>
    ))}
  </View>
);

export default AmountKeypad;
