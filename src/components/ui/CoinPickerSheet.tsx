import { forwardRef, useCallback, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View, type ViewToken } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  type BottomSheetBackdropProps,
  type BottomSheetFlatListMethods,
} from "@gorhom/bottom-sheet";
import ScrollToTopButton from "@/components/ui/ScrollToTopButton";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useMarketsList } from "@/hooks/useMarketsList";
import { colors } from "@/theme/colors";
import type { Coin } from "@/types/coin";

const SNAP_POINTS = ["85%"];

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 50 };

// Quantas moedas precisam ter passado para o atalho de voltar ao topo aparecer.
const SCROLL_TOP_AFTER_ITEMS = 8;

const keyExtractor = (coin: Coin) => coin.id;

type CoinPickerSheetProps = {
  title: string;
  renderCoin: (coin: Coin) => ReactElement;
};

const CoinPickerSheet = forwardRef<BottomSheetModal, CoinPickerSheetProps>(({ title, renderCoin }, ref) => {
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

  const renderItem = useCallback(({ item }: { item: Coin }) => renderCoin(item), [renderCoin]);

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
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            viewabilityConfig={VIEWABILITY_CONFIG}
            onViewableItemsChanged={handleViewableItemsChanged}
            ListFooterComponent={isFetchingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
          />

          <ScrollToTopButton visible={canScrollToTop} onPress={scrollToTop} />
        </View>
      )}
    </BottomSheetModal>
  );
});

CoinPickerSheet.displayName = "CoinPickerSheet";

export default CoinPickerSheet;
