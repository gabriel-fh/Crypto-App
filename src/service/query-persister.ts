import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { hashKey } from "@tanstack/react-query";
import { coinsMarketsInfiniteQuery } from "./queries/coins.queries";
import { cacheQueryStorage, StorageKeys, STORAGE_SCHEMA_VERSION } from "./storage";
import type { PersistedClient, PersistQueryClientProviderProps } from "@tanstack/react-query-persist-client";

const MARKETS_HASH = hashKey(coinsMarketsInfiniteQuery.queryKey);

type PersistedPages = { pages: unknown[]; pageParams: unknown[] };

// A restauração já descarta as páginas extras (ver collapseMarketsToFirstPage), então gravá-las
// é trabalho jogado fora, o cache inteiro vira JSON de novo a cada throttle, e cada
// paginada engorda esse blob aumentando o tamanho do arquivo. Só a primeira desce para o disco 
const withFirstMarketsPage = (client: PersistedClient): PersistedClient => ({
  ...client,
  clientState: {
    ...client.clientState,
    queries: client.clientState.queries.map((query) => {
      if (query.queryHash !== MARKETS_HASH) return query;

      const data = query.state.data as PersistedPages | undefined;
      if (data == null || data.pages.length <= 1) return query;

      // Só o data é trocado, e por cópia, mutar as páginas aqui atingiria a lista na tela, e
      // refazer o state perderia o dataUpdatedAt que faz a revalidação disparar na volta.
      return {
        ...query,
        state: {
          ...query.state,
          data: { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) },
        },
      };
    }),
  },
});

const queryPersister = createAsyncStoragePersister({
  storage: cacheQueryStorage,
  key: StorageKeys.CACHE_QUERY,
  throttleTime: 3000,
  serialize: (client) => JSON.stringify(withFirstMarketsPage(client)),
});

export const queryPersistOptions: PersistQueryClientProviderProps["persistOptions"] = {
  persister: queryPersister,
  buster: STORAGE_SCHEMA_VERSION,
};
