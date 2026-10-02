import { forwardRef, useCallback, useRef, useState, type ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import CoinPickerList from "@/components/ui/CoinPickerList";
import SheetBackdrop from "@/components/ui/SheetBackdrop";
import { useBackHandler } from "@/hooks/useBackHandler";
import { colors } from "@/theme/colors";
import { sheetTheme } from "@/theme/sheet";
import type { Coin } from "@/types/coin";

const SNAP_POINTS = ["85%"];

type CoinPickerSheetProps = {
  title: string;
  renderCoin: (coin: Coin) => ReactElement;
  searchable?: boolean;
  searchPlaceholder?: string;
  excludeId?: string;
  selectedId?: string;
};

const CoinPickerSheet = forwardRef<BottomSheetModal, CoinPickerSheetProps>(
  ({ title, renderCoin, searchable = false, searchPlaceholder, excludeId, selectedId }, ref) => {
    const modalRef = useRef<BottomSheetModal | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    const attachModalRef = useCallback(
      (instance: BottomSheetModal | null) => {
        modalRef.current = instance;
        if (typeof ref === "function") ref(instance);
        else if (ref) ref.current = instance;
      },
      [ref],
    );

    const close = useCallback(() => modalRef.current?.dismiss(), []);

    // O voltar do Android fecha o sheet, senão ele desfaz a navegação com o sheet ainda por cima.
    useBackHandler(isOpen, close);

    const handleChange = useCallback((index: number) => setIsOpen(index >= 0), []);

    // A lista e o termo digitado vivem no conteúdo, que o modal desmonta ao fechar, o estado
    // morre com ele, e a lista de moedas só custa enquanto o sheet está na tela.
    const handleDismiss = useCallback(() => setIsOpen(false), []);

    return (
      <BottomSheetModal
        ref={attachModalRef}
        snapPoints={SNAP_POINTS}
        enableDynamicSizing={false}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        backdropComponent={SheetBackdrop}
        {...sheetTheme}
        onChange={handleChange}
        onDismiss={handleDismiss}
      >
        <View className={`flex-row items-center gap-3 px-4 pb-3 ${searchable ? "" : "border-b border-outline"}`}>
          <Text className="min-w-0 flex-1 font-semibold text-lg text-ink" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>

          <TouchableOpacity
            onPress={close}
            activeOpacity={0.7}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
          >
            <MaterialCommunityIcons name="close" size={22} color={colors.ink.muted} />
          </TouchableOpacity>
        </View>

        <CoinPickerList
          renderCoin={renderCoin}
          searchable={searchable}
          searchPlaceholder={searchPlaceholder}
          excludeId={excludeId}
          selectedId={selectedId}
        />
      </BottomSheetModal>
    );
  },
);

CoinPickerSheet.displayName = "CoinPickerSheet";

export default CoinPickerSheet;
