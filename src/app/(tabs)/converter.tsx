import { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import AmountKeypad from "@/components/converter/AmountKeypad";
import ConverterDisplay from "@/components/converter/ConverterDisplay";
import ConverterHeader from "@/components/converter/ConverterHeader";
import CoinPickerCard from "@/components/converter/CoinPickerCard";
import CoinPickerSheet from "@/components/ui/CoinPickerSheet";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useAmountInput } from "@/hooks/useAmountInput";
import { useCoinQuote } from "@/hooks/useCoinQuote";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { formatCryptoAmount } from "@/utils/format";
import type { Coin } from "@/types/coin";

const DEFAULT_COIN_ID = "bitcoin";
const DEFAULT_SYMBOL = "BTC";

export default function Converter() {
  const insets = useSafeAreaInsets();
  const amount = useAmountInput();
  const [coinId, setCoinId] = useState(DEFAULT_COIN_ID);
  const { coin, price, state, refetch, updatedAt } = useCoinQuote(coinId);

  useReportDataAge([updatedAt]);

  const pickerRef = useRef<BottomSheetModal>(null);

  const openPicker = useCallback(() => pickerRef.current?.present(), []);

  const selectCoin = useCallback((selected: Coin) => {
    setCoinId(selected.id);
    pickerRef.current?.dismiss();
  }, []);

  const renderCoin = useCallback(
    (item: Coin) => <CoinPickerCard coin={item} isSelected={item.id === coinId} onPress={selectCoin} />,
    [coinId, selectCoin],
  );

  const symbol = coin?.symbol.toUpperCase() ?? DEFAULT_SYMBOL;

  return (
    <View className="flex-1" style={{ paddingBottom: insets.bottom }}>
      <ConverterHeader symbol={symbol} onSelectCoin={openPicker} />

      {state === "ok" || state === "loading" ? (
        <>
          <ConverterDisplay
            amount={amount.formatted}
            symbol={symbol}
            converted={formatCryptoAmount(price ? amount.value / price : 0)}
            isLoadingRate={state === "loading"}
          />
          <AmountKeypad onKeyPress={amount.pressKey} />
        </>
      ) : (
        <QueryStateMessage state={state} onRetry={refetch} />
      )}

      <CoinPickerSheet ref={pickerRef} title="Escolher moeda" renderCoin={renderCoin} />
    </View>
  );
}
