import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import type { PersistQueryClientProviderProps } from "@tanstack/react-query-persist-client";
import { cacheQueryStorage, StorageKeys, STORAGE_SCHEMA_VERSION } from "./storage";

const queryPersister = createAsyncStoragePersister({
  storage: cacheQueryStorage,
  key: StorageKeys.CACHE_QUERY,
});

export const queryPersistOptions: PersistQueryClientProviderProps["persistOptions"] = {
  persister: queryPersister,
  buster: STORAGE_SCHEMA_VERSION,
};
