import { useQuery } from "@tanstack/react-query";
import { MIN_SEARCH_TERM_LENGTH, SEARCH_DEBOUNCE } from "@/constants/api";
import { useCoinSearch } from "@/hooks/useCoinSearch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useIsOnline } from "@/hooks/useIsOnline";
import type { SearchMode } from "@/hooks/useSearchMode";
import { coinSearchQuery } from "@/service/queries/coins.queries";
import type { Coin } from "@/types/coin";

const NO_COINS: Coin[] = [];

// O filtro local só enxerga as páginas já carregadas. Quando ele não acha nada, a /search
// alcança o catálogo inteiro e é o que faz uma moeda fora do top 250 aparecer com preço
export const useMarketSearch = (coins: Coin[], { isSearching, term }: SearchMode) => {
  const isOnline = useIsOnline();

  const { term: searchTerm, results: localCoins } = useCoinSearch(coins, term, isSearching);
  const debouncedTerm = useDebouncedValue(searchTerm, SEARCH_DEBOUNCE);

  const hasTerm = searchTerm.length > 0;
  const noLocalMatch = isSearching && hasTerm && localCoins.length === 0;
  const canSearchRemotely = noLocalMatch && isOnline && searchTerm.length >= MIN_SEARCH_TERM_LENGTH;

  const remoteSearch = useQuery({
    ...coinSearchQuery(debouncedTerm),
    enabled: canSearchRemotely && debouncedTerm === searchTerm,
  });

  const isRemoteLoading = canSearchRemotely && (debouncedTerm !== searchTerm || remoteSearch.isFetching);
  const listCoins = noLocalMatch ? (remoteSearch.data ?? NO_COINS) : localCoins;
  const isEmptySearch = noLocalMatch && !isRemoteLoading && listCoins.length === 0;

  return { listCoins, hasTerm, isRemoteLoading, isEmptySearch };
};
