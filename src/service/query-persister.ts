import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { cacheQueryStorage, StorageKeys, STORAGE_SCHEMA_VERSION } from "./storage";
import type { PersistQueryClientProviderProps } from "@tanstack/react-query-persist-client";

const queryPersister = createAsyncStoragePersister({
  storage: cacheQueryStorage,
  key: StorageKeys.CACHE_QUERY,
  throttleTime: 3000,
});

export const queryPersistOptions: PersistQueryClientProviderProps["persistOptions"] = {
  persister: queryPersister,
  buster: STORAGE_SCHEMA_VERSION,
};
