import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AmountKeypad from "@/components/converter/AmountKeypad";
import ConverterDisplay from "@/components/converter/ConverterDisplay";
import ConverterHeader from "@/components/converter/ConverterHeader";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useAmountInput } from "@/hooks/useAmountInput";
import { useCoinQuote } from "@/hooks/useCoinQuote";
import { formatCryptoAmount } from "@/utils/format";

const DEFAULT_COIN_ID = "bitcoin";
const DEFAULT_SYMBOL = "BTC";

export default function Converter() {
  const insets = useSafeAreaInsets();
  const amount = useAmountInput();
  const { coin, state, refetch } = useCoinQuote(DEFAULT_COIN_ID);

  const symbol = coin?.symbol.toUpperCase() ?? DEFAULT_SYMBOL;
  const rate = coin?.current_price;

  return (
    <View className="flex-1" style={{ paddingBottom: insets.bottom }}>
      <ConverterHeader symbol={symbol} />

      {state === "ok" || state === "loading" ? (
        <>
          <ConverterDisplay
            amount={amount.formatted}
            symbol={symbol}
            converted={formatCryptoAmount(rate ? amount.value / rate : 0)}
            isLoadingRate={rate == null}
          />
          <AmountKeypad onKeyPress={amount.pressKey} />
        </>
      ) : (
        <QueryStateMessage state={state} onRetry={refetch} />
      )}
    </View>
  );
}
