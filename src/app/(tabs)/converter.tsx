import { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AmountKeypad from "@/components/ui/AmountKeypad";
import Coincard from "@/components/ui/Coincard";
import CoinPickerSheet from "@/components/ui/CoinPickerSheet";
import ConverterDisplay from "@/components/ui/ConverterDisplay";
import ConverterHeader from "@/components/ui/ConverterHeader";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { DEFAULT_COIN_ID, DEFAULT_COIN_SYMBOL } from "@/constants/coin";
import { useAmountInput } from "@/hooks/useAmountInput";
import { useCoinQuote } from "@/hooks/useCoinQuote";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import type { Coin } from "@/types/coin";
import { formatCryptoAmount } from "@/utils/format";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";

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
    (item: Coin) => <Coincard coin={item} onPress={selectCoin} pressHint="Seleciona a moeda para converter" />,
    [selectCoin],
  );

  const symbol = coin?.symbol.toUpperCase() ?? DEFAULT_COIN_SYMBOL;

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

      <CoinPickerSheet ref={pickerRef} title="Escolher moeda" renderCoin={renderCoin} searchable selectedId={coinId} />
    </View>
  );
}
