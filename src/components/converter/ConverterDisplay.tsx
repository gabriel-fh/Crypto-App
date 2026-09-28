import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "@/theme/colors";

type ConverterDisplayProps = {
  amount: string;
  symbol: string;
  converted: string;
  isLoadingRate?: boolean;
};

const ConverterDisplay = ({ amount, symbol, converted, isLoadingRate = false }: ConverterDisplayProps) => (
  <View
    className="flex-1 items-center justify-center px-6"
    accessible
    accessibilityLiveRegion="polite"
    accessibilityLabel={
      isLoadingRate
        ? `Valor em reais: ${amount}. Carregando a cotação de ${symbol}.`
        : `Valor em reais: ${amount}. Equivalente a ${converted} ${symbol}.`
    }
  >
    <Text className="font-medium text-base text-ink-muted">Digite o valor em reais</Text>

    <Text className="mt-1.5 font-semibold text-2xl leading-tight text-ink" numberOfLines={1} adjustsFontSizeToFit>
      {amount}
    </Text>

    <View className="mt-2 h-6 justify-center">
      {isLoadingRate ? (
        <ActivityIndicator size="small" color={colors.ink.muted} />
      ) : (
        <Text className="font-medium text-base text-ink-muted" numberOfLines={1}>
          {symbol}: {converted}
        </Text>
      )}
    </View>
  </View>
);

export default ConverterDisplay;
