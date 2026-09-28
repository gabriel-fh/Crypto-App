import { Text, View } from "react-native";

type ConverterDisplayProps = {
  amount: string;
  symbol: string;
  converted: string;
};

const ConverterDisplay = ({ amount, symbol, converted }: ConverterDisplayProps) => (
  <View
    className="flex-1 items-center justify-center px-6"
    accessible
    accessibilityLiveRegion="polite"
    accessibilityLabel={`Valor em reais: ${amount}. Equivalente a ${converted} ${symbol}.`}
  >
    <Text className="font-medium text-[13px] text-ink-muted">Digite o valor em reais</Text>

    <Text className="mt-1.5 font-semibold text-[44px] leading-tight text-ink" numberOfLines={1} adjustsFontSizeToFit>
      {amount}
    </Text>

    <Text className="mt-2 font-medium text-[15px] text-ink-muted" numberOfLines={1}>
      {symbol}: {converted}
    </Text>
  </View>
);

export default ConverterDisplay;
