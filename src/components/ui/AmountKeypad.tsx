import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, Text, View } from "react-native";
import { BACKSPACE_KEY, CLEAR_KEY, KEY_ROWS, type KeypadKey } from "@/constants/keypad";
import { colors } from "@/theme/colors";
import { keyPressHaptic } from "@/utils/haptics";

const SPOKEN_LABELS: Partial<Record<KeypadKey, string>> = {
  [CLEAR_KEY]: "limpar",
  [BACKSPACE_KEY]: "apagar",
};

type AmountKeypadProps = {
  onKeyPress: (key: KeypadKey) => void;
};

const AmountKeypad = ({ onKeyPress }: AmountKeypadProps) => (
  <View className="pb-2">
    {KEY_ROWS.map((row) => (
      <View key={row.join("")} className="flex-row">
        {row.map((key) => (
          <Pressable
            key={key}
            onPress={() => {
              keyPressHaptic();
              onKeyPress(key);
            }}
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
