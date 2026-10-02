import { useCallback, useRef } from "react";
import { AccessibilityInfo, Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SheetBackdrop from "@/components/ui/SheetBackdrop";
import { colors } from "@/theme/colors";
import { sheetTheme } from "@/theme/sheet";
import type { MarketSort } from "@/types/market";
import { tabPressHaptic } from "@/utils/haptics";

const SORT_OPTIONS: { key: MarketSort; label: string }[] = [
  { key: "default", label: "Padrão" },
  { key: "name", label: "Nome (A–Z)" },
  { key: "price_desc", label: "Maior preço" },
  { key: "price_asc", label: "Menor preço" },
  { key: "change_desc", label: "Maior variação" },
  { key: "change_asc", label: "Menor variação" },
];

// A ordem da API é o estado neutro: só o que foge dela acende o indicador no ícone.
const DEFAULT_SORT: MarketSort = "default";

const labelOf = (sort: MarketSort) => SORT_OPTIONS.find((option) => option.key === sort)?.label ?? "";

type MarketSortControlProps = {
  value: MarketSort;
  onChange: (sort: MarketSort) => void;
};

const MarketSortControl = ({ value, onChange }: MarketSortControlProps) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const pendingSort = useRef<MarketSort | null>(null);
  const insets = useSafeAreaInsets();

  const open = useCallback(() => sheetRef.current?.present(), []);

  // A lista se reordena sem nada mudar na tela para quem usa leitor, daí o aviso.
  const select = useCallback((sort: MarketSort) => {
    tabPressHaptic();
    pendingSort.current = sort;
    sheetRef.current?.dismiss();
    AccessibilityInfo.announceForAccessibility(`Lista ordenada por ${labelOf(sort).toLowerCase()}`);
  }, []);

  // Reordenar a lista inteira no mesmo tique do dismiss punha o trabalho dentro da animação de
  // fechamento. Esperar o sheet sair deixa a reordenação acontecer com a tela parada.
  const handleDismiss = useCallback(() => {
    const sort = pendingSort.current;
    pendingSort.current = null;
    if (sort != null) onChange(sort);
  }, [onChange]);

  const isActive = value !== DEFAULT_SORT;

  return (
    <>
      <TouchableOpacity
        onPress={open}
        activeOpacity={0.7}
        hitSlop={16}
        accessibilityRole="button"
        accessibilityLabel={`Ordenar por: ${labelOf(value)}`}
        accessibilityHint="Abre as opções de ordenação"
        className="relative pb-1.5"
      >
        <MaterialCommunityIcons
          name="filter-variant"
          size={22}
          color={isActive ? colors.primary.DEFAULT : colors.ink.muted}
        />

        {isActive && (
          <View className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-background bg-primary" />
        )}
      </TouchableOpacity>

      <BottomSheetModal
        ref={sheetRef}
        enableDynamicSizing
        enablePanDownToClose
        backdropComponent={SheetBackdrop}
        {...sheetTheme}
        onDismiss={handleDismiss}
      >
        <BottomSheetView style={{ paddingBottom: insets.bottom + 8 }}>
          <Text className="border-b border-outline px-4 pb-3 font-semibold text-lg text-ink" accessibilityRole="header">
            Ordenar por
          </Text>

          <View accessibilityRole="radiogroup">
            {SORT_OPTIONS.map((option) => {
              const selected = option.key === value;
              return (
                <TouchableOpacity
                  key={option.key}
                  onPress={() => select(option.key)}
                  activeOpacity={0.7}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={option.label}
                  className="flex-row items-center justify-between px-4 py-3.5"
                >
                  <Text className={`font-medium text-[15px] ${selected ? "text-primary" : "text-ink"}`}>
                    {option.label}
                  </Text>

                  {selected && <MaterialCommunityIcons name="check" size={20} color={colors.primary.DEFAULT} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
};

export default MarketSortControl;
