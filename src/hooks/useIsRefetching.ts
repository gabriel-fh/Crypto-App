import { useIsFetching, type QueryFilters } from "@tanstack/react-query";

export const useIsRefetching = (filters: QueryFilters) =>
  useIsFetching({
    ...filters,
    // Só a revalidação de dado que já está na tela conta como refresh: a primeira
    // carga tem o indicador central e a página nova tem o do rodapé.
    predicate: (query) => query.state.data !== undefined && query.state.fetchMeta?.fetchMore == null,
  }) > 0;
