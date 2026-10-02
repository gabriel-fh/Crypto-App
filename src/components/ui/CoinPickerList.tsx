import { useCallback, useMemo, useRef, useState, type ReactElement } from "react";
import { Text, View, type ViewToken } from "react-native";
import { BottomSheetFlatList, BottomSheetTextInput, type BottomSheetFlatListMethods } from "@gorhom/bottom-sheet";
import { cssInterop } from "nativewind";
import LoadingState, { ListFooterLoader } from "@/components/ui/LoadingState";
import ScrollToTopButton from "@/components/ui/ScrollToTopButton";
import SearchInput from "@/components/ui/SearchInput";
import { NoCoinsFound, QueryStateMessage } from "@/components/ui/StateMessage";
import { useCoinSearch } from "@/hooks/useCoinSearch";
import { useMarketsList } from "@/hooks/useMarketsList";
import type { Coin } from "@/types/coin";
import { idKeyExtractor } from "@/utils/list";

cssInterop(BottomSheetTextInput, { className: "style" });

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 50 };

const CONTENT_STYLE = { paddingTop: 12, paddingBottom: 16 };

// Quantas moedas precisam ter passado para o atalho de voltar ao topo aparecer.
const SCROLL_TOP_AFTER_ITEMS = 8;

// Este conteudo so monta quando o sheet e apresentado, entao a primeira leva de celulas cai
// dentro da animacao de abertura: 7 cobrem a tela aberta em 85%, e o resto entra em lotes
// pequenos. Sem isso a lista pega o windowSize 21 do default e monta ~110 cards de uma vez.
const LIST_TUNING = {
  initialNumToRender: 7,
  maxToRenderPerBatch: 7,
  windowSize: 5,
  updateCellsBatchingPeriod: 60,
} as const;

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

type CoinPickerListProps = {
  renderCoin: (coin: Coin) => ReactElement;
  searchable: boolean;
  searchPlaceholder?: string;
  excludeId?: string;
  selectedId?: string;
};

const CoinPickerList = ({ renderCoin, searchable, searchPlaceholder, excludeId, selectedId }: CoinPickerListProps) => {
  const listRef = useRef<BottomSheetFlatListMethods>(null);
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

  const clearTerm = useCallback(() => setTerm(""), []);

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
    <>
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
        <LoadingState label="Carregando as moedas" />
      ) : state !== "ok" ? (
        <QueryStateMessage state={state} onRetry={refetch} />
      ) : hasTerm && listCoins.length === 0 ? (
        <NoCoinsFound term={term} onClear={clearTerm} />
      ) : (
        <View className="flex-1">
          <BottomSheetFlatList
            ref={listRef}
            data={rows}
            keyExtractor={idKeyExtractor}
            renderItem={renderItem}
            ItemSeparatorComponent={ItemSeparator}
            contentContainerStyle={CONTENT_STYLE}
            {...LIST_TUNING}
            onEndReached={hasTerm ? undefined : loadMore}
            onEndReachedThreshold={0.5}
            viewabilityConfig={VIEWABILITY_CONFIG}
            onViewableItemsChanged={handleViewableItemsChanged}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListFooterComponent={isFetchingMore && !hasTerm ? <ListFooterLoader label="Carregando mais moedas" /> : null}
          />

          <ScrollToTopButton visible={canScrollToTop} onPress={scrollToTop} />
        </View>
      )}
    </>
  );
};

export default CoinPickerList;
