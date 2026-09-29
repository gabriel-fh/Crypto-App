import { useCallback, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import AmountKeypad from "@/components/ui/AmountKeypad";
import ConverterDisplay from "@/components/ui/ConverterDisplay";
import ConverterHeader from "@/components/ui/ConverterHeader";
import CoinPickerCard from "@/components/ui/CoinPickerCard";
import CoinPickerSheet from "@/components/ui/CoinPickerSheet";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useGoBack } from "@/hooks/useGoBack";
import { useAmountInput } from "@/hooks/useAmountInput";
import { useCoinQuote } from "@/hooks/useCoinQuote";
import { useReportDataAge } from "@/hooks/useReportDataAge";
import { useAddAlert } from "@/store/alerts.store";
import { formatCryptoAmount } from "@/utils/format";
import type { AlertDirection } from "@/types/alert";
import type { Coin } from "@/types/coin";
import { useLocalSearchParams } from "expo-router";

const DEFAULT_COIN_ID = "bitcoin";
const DEFAULT_SYMBOL = "BTC";

export default function NewAlert() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ coinId?: string }>();
  const amount = useAmountInput();
  const [coinId, setCoinId] = useState(params.coinId ?? DEFAULT_COIN_ID);
  const [direction, setDirection] = useState<AlertDirection>("up");
  const { coin, price, state, refetch, updatedAt } = useCoinQuote(coinId);
  const addAlert = useAddAlert();
  const goBack = useGoBack("/(tabs)/alerts");

  useReportDataAge([updatedAt]);

  const pickerRef = useRef<BottomSheetModal>(null);

  const openPicker = useCallback(() => pickerRef.current?.present(), []);

  const selectCoin = useCallback((selected: Coin) => {
    setCoinId(selected.id);
    pickerRef.current?.dismiss();
  }, []);

  const toggleDirection = useCallback(() => {
    setDirection((current) => (current === "up" ? "down" : "up"));
  }, []);

  const createAlert = useCallback(() => {
    if (!coin || price == null || amount.value <= 0) return;
    addAlert({
      coinId: coin.id,
      coinName: coin.name,
      coinSymbol: coin.symbol,
      createdPrice: price,
      direction,
      targetPrice: amount.value,
    });
    goBack();
  }, [addAlert, amount.value, coin, direction, goBack, price]);

  const renderCoin = useCallback(
    (item: Coin) => <CoinPickerCard coin={item} isSelected={item.id === coinId} onPress={selectCoin} />,
    [coinId, selectCoin],
  );

  const symbol = coin?.symbol.toUpperCase() ?? DEFAULT_SYMBOL;
  const canCreate = coin != null && price != null && amount.value > 0;

  return (
    <View className="flex-1" style={{ paddingBottom: insets.bottom }}>
      <ConverterHeader title="Novo alerta" symbol={symbol} onSelectCoin={openPicker} />

      {state === "ok" || state === "loading" ? (
        <>
          <ConverterDisplay
            alert
            direction={direction}
            onToggleDirection={toggleDirection}
            amount={amount.formatted}
            symbol={symbol}
            converted={formatCryptoAmount(price ? amount.value / price : 0)}
            isLoadingRate={state === "loading"}
          />
          <AmountKeypad onKeyPress={amount.pressKey} />

          <TouchableOpacity
            onPress={createAlert}
            disabled={!canCreate}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canCreate }}
            className={`mx-4 mb-2 mt-3 items-center rounded-full py-3.5 ${canCreate ? "bg-primary" : "bg-outline"}`}
          >
            <Text className="font-semibold text-base text-surface">Criar alerta</Text>
          </TouchableOpacity>
        </>
      ) : (
        <QueryStateMessage state={state} onRetry={refetch} />
      )}

      <CoinPickerSheet ref={pickerRef} title="Escolher moeda" renderCoin={renderCoin} />
    </View>
  );
}
