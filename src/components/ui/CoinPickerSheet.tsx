import { forwardRef, useCallback, useRef, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View, type ViewToken } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  type BottomSheetBackdropProps,
  type BottomSheetFlatListMethods,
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

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 50 };

// Quantas moedas precisam ter passado para o atalho de voltar ao topo aparecer.
const SCROLL_TOP_AFTER_ITEMS = 8;

type CoinPickerSheetProps = {
  title: string;
  selectedId?: string;
  onSelect: (coin: Coin) => void;
};

const CoinPickerSheet = forwardRef<BottomSheetModal, CoinPickerSheetProps>(
  ({ title, selectedId, onSelect }, ref) => {
    const insets = useSafeAreaInsets();
    const modalRef = useRef<BottomSheetModal | null>(null);
    const listRef = useRef<BottomSheetFlatListMethods>(null);
    const [canScrollToTop, setCanScrollToTop] = useState(false);
    const { coins, state, refetch, loadMore, isFetchingMore } = useMarketsList("all");

    const attachModalRef = useCallback(
      (instance: BottomSheetModal | null) => {
        modalRef.current = instance;
        if (typeof ref === "function") ref(instance);
        else if (ref) ref.current = instance;
      },
      [ref],
    );

    const close = useCallback(() => modalRef.current?.dismiss(), []);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.4} />
      ),
      [],
    );

    const handleViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const firstVisible = viewableItems[0]?.index ?? 0;
      setCanScrollToTop(firstVisible >= SCROLL_TOP_AFTER_ITEMS);
    }, []);

    const scrollToTop = useCallback(() => {
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    }, []);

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
        ref={attachModalRef}
        snapPoints={SNAP_POINTS}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: colors.surface }}
        handleIndicatorStyle={{ backgroundColor: colors.outline }}
        onDismiss={() => setCanScrollToTop(false)}
      >
        <View className="flex-row items-center gap-3 border-b border-outline px-4 pb-3">
          <Text
            className="min-w-0 flex-1 font-semibold text-lg text-ink"
            accessibilityRole="header"
            numberOfLines={1}
          >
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

        {state === "loading" ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary.DEFAULT} accessibilityLabel="Carregando as moedas" />
          </View>
        ) : state !== "ok" ? (
          <QueryStateMessage state={state} onRetry={refetch} />
        ) : (
          <View className="flex-1">
            <BottomSheetFlatList
              ref={listRef}
              data={coins}
              keyExtractor={(coin: Coin) => coin.id}
              renderItem={renderItem}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              viewabilityConfig={VIEWABILITY_CONFIG}
              onViewableItemsChanged={handleViewableItemsChanged}
              ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
            />

            {canScrollToTop && (
              <Animated.View
                entering={FadeIn.duration(150)}
                exiting={FadeOut.duration(150)}
                pointerEvents="box-none"
                className="absolute inset-x-0 items-center"
                style={{ bottom: insets.bottom + 16 }}
              >
                <TouchableOpacity
                  onPress={scrollToTop}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Voltar ao topo da lista"
                  className="h-11 w-11 items-center justify-center rounded-full border border-outline bg-surface shadow-md"
                >
                  <MaterialCommunityIcons name="chevron-up" size={24} color={colors.ink.soft} />
                </TouchableOpacity>
              </Animated.View>
            )}
          </View>
        )}
      </BottomSheetModal>
    );
  },
);

CoinPickerSheet.displayName = "CoinPickerSheet";

export default CoinPickerSheet;
