import { forwardRef, useCallback } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useMarketsList } from "@/hooks/useMarketsList";
import { colors } from "@/theme/colors";
import { formatCurrency } from "@/utils/format";
import type { Coin } from "@/types/coin";

cssInterop(Image, { className: "style" });

const SNAP_POINTS = ["85%"];

type CoinPickerSheetProps = {
  title: string;
  selectedId?: string;
  onSelect: (coin: Coin) => void;
};

const CoinPickerSheet = forwardRef<BottomSheetModal, CoinPickerSheetProps>(
  ({ title, selectedId, onSelect }, ref) => {
    const { coins, state, refetch, loadMore, isFetchingMore } = useMarketsList("all");

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.4} />
      ),
      [],
    );

    const renderItem = useCallback(
      ({ item }: { item: Coin }) => {
        const isSelected = item.id === selectedId;

        return (
          <TouchableOpacity
            onPress={() => onSelect(item)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${item.name}, ${item.symbol.toUpperCase()}, ${formatCurrency(item.current_price)}`}
            className="flex-row items-center gap-3 px-4 py-3"
          >
            <Image
              source={{ uri: item.image }}
              className="h-9 w-9 rounded-full"
              contentFit="contain"
              cachePolicy="memory-disk"
            />

            <View className="min-w-0 flex-1">
              <Text className="font-semibold text-[15px] text-ink" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="mt-0.5 font-medium text-[13px] text-ink-muted">{item.symbol.toUpperCase()}</Text>
            </View>

            <Text className="shrink-0 font-medium text-[13px] text-ink-muted">
              {formatCurrency(item.current_price)}
            </Text>

            {isSelected && <MaterialCommunityIcons name="check" size={20} color={colors.primary.DEFAULT} />}
          </TouchableOpacity>
        );
      },
      [onSelect, selectedId],
    );

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={SNAP_POINTS}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: colors.surface }}
        handleIndicatorStyle={{ backgroundColor: colors.outline }}
      >
        <View className="border-b border-outline px-4 pb-3">
          <Text className="font-semibold text-lg text-ink" accessibilityRole="header">
            {title}
          </Text>
        </View>

        {state === "loading" ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary.DEFAULT} accessibilityLabel="Carregando as moedas" />
          </View>
        ) : state !== "ok" ? (
          <QueryStateMessage state={state} onRetry={refetch} />
        ) : (
          <BottomSheetFlatList
            data={coins}
            keyExtractor={(coin: Coin) => coin.id}
            renderItem={renderItem}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
          />
        )}
      </BottomSheetModal>
    );
  },
);

CoinPickerSheet.displayName = "CoinPickerSheet";

export default CoinPickerSheet;
