import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AmountKeypad from "@/components/converter/AmountKeypad";
import ConverterDisplay from "@/components/converter/ConverterDisplay";
import ConverterHeader from "@/components/converter/ConverterHeader";
import { useAmountInput } from "@/hooks/useAmountInput";

export default function Converter() {
  const insets = useSafeAreaInsets();
  const amount = useAmountInput();

  return (
    <View className="flex-1" style={{ paddingBottom: insets.bottom }}>
      <ConverterHeader symbol="BTC" />
      <ConverterDisplay amount={amount.formatted} symbol="BTC" converted="0,00" />
      <AmountKeypad onKeyPress={amount.pressKey} />
    </View>
  );
}
