import { forwardRef, useCallback, useMemo, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View, type ViewToken } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetTextInput,
  type BottomSheetBackdropProps,
  type BottomSheetFlatListMethods,
} from "@gorhom/bottom-sheet";
import { cssInterop } from "nativewind";
import ScrollToTopButton from "@/components/ui/ScrollToTopButton";
import SearchInput from "@/components/ui/SearchInput";
import StateMessage, { QueryStateMessage } from "@/components/ui/StateMessage";
import { useBackHandler } from "@/hooks/useBackHandler";
import { useCoinSearch } from "@/hooks/useCoinSearch";
import { useMarketsList } from "@/hooks/useMarketsList";
import { colors } from "@/theme/colors";
import type { Coin } from "@/types/coin";
import { idKeyExtractor } from "@/utils/list";

cssInterop(BottomSheetTextInput, { className: "style" });

const SNAP_POINTS = ["85%"];

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 50 };

const CONTENT_STYLE = { paddingTop: 12, paddingBottom: 16 };

// Quantas moedas precisam ter passado para o atalho de voltar ao topo aparecer.
const SCROLL_TOP_AFTER_ITEMS = 8;

/** Cabeçalho das seções que separam a moeda escolhida do resto da lista. */
type SectionRow = { id: string; label: string; spaced?: boolean };

type Row = Coin | SectionRow;

const SELECTED_SECTION: SectionRow = { id: "section-selected", label: "Moeda selecionada" };

const REMAINING_SECTION: SectionRow = { id: "section-remaining", label: "Moedas restantes", spaced: true };

const isSection = (row: Row): row is SectionRow => "label" in row;

const ItemSeparator = () => <View className="h-3" />;

const SectionLabel = ({ label, spaced }: SectionRow) => (
  <Text className={`px-4 font-medium text-sm text-ink-subtle ${spaced ? "mt-3" : ""}`} accessibilityRole="header">
    {label}
  </Text>
);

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
    const listRef = useRef<BottomSheetFlatListMethods>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [canScrollToTop, setCanScrollToTop] = useState(false);
    const [term, setTerm] = useState("");
    const { coins, state, refetch, loadMore, isFetchingMore } = useMarketsList("all");

    const available = useMemo(
      () => (excludeId ? coins.filter((coin) => coin.id !== excludeId) : coins),
      [coins, excludeId],
    );

    const { term: searchTerm, results: listCoins } = useCoinSearch(available, term, searchable);

    const hasTerm = searchTerm.length > 0;

    // A moeda em uso sobe para a primeira seção; sem nenhuma selecionada, a lista segue corrida.
    const rows = useMemo<Row[]>(() => {
      const selected = selectedId ? listCoins.find((coin) => coin.id === selectedId) : undefined;
      if (!selected) return listCoins;

      return [SELECTED_SECTION, selected, REMAINING_SECTION, ...listCoins.filter((coin) => coin.id !== selected.id)];
    }, [listCoins, selectedId]);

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

    const clearTerm = useCallback(() => setTerm(""), []);

    const handleChange = useCallback((index: number) => setIsOpen(index >= 0), []);

    const handleDismiss = useCallback(() => {
      setIsOpen(false);
      setCanScrollToTop(false);
      setTerm("");
    }, []);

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
      ({ item }: { item: Row }) => (isSection(item) ? <SectionLabel {...item} /> : renderCoin(item)),
      [renderCoin],
    );

    return (
      <BottomSheetModal
        ref={attachModalRef}
        snapPoints={SNAP_POINTS}
        enableDynamicSizing={false}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: colors.surface }}
        handleIndicatorStyle={{ backgroundColor: colors.outline }}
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

        {searchable && (
          <SearchInput
            value={term}
            onChangeText={setTerm}
            placeholder={searchPlaceholder}
            InputComponent={BottomSheetTextInput}
            className="border-b border-outline px-4 pb-3"
          />
        )}

        {state === "loading" ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary.DEFAULT} accessibilityLabel="Carregando as moedas" />
          </View>
        ) : state !== "ok" ? (
          <QueryStateMessage state={state} onRetry={refetch} />
        ) : hasTerm && listCoins.length === 0 ? (
          <StateMessage
            icon="search"
            title="Nenhuma moeda encontrada"
            description={`Nada corresponde a "${term.trim()}". Confira a grafia ou busque pelo símbolo, como BTC.`}
            actionLabel="Limpar busca"
            onAction={clearTerm}
          />
        ) : (
          <View className="flex-1">
            <BottomSheetFlatList
              ref={listRef}
              data={rows}
              keyExtractor={idKeyExtractor}
              renderItem={renderItem}
              ItemSeparatorComponent={ItemSeparator}
              contentContainerStyle={CONTENT_STYLE}
              onEndReached={hasTerm ? undefined : loadMore}
              onEndReachedThreshold={0.5}
              viewabilityConfig={VIEWABILITY_CONFIG}
              onViewableItemsChanged={handleViewableItemsChanged}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              ListFooterComponent={
                isFetchingMore && !hasTerm ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null
              }
            />

            <ScrollToTopButton visible={canScrollToTop} onPress={scrollToTop} />
          </View>
        )}
      </BottomSheetModal>
    );
  },
);

CoinPickerSheet.displayName = "CoinPickerSheet";

export default CoinPickerSheet;
