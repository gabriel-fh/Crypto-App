import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { cacheQueryStorage, StorageKeys } from "./storage";

export const queryPersister = createAsyncStoragePersister({
  storage: cacheQueryStorage,
  key: StorageKeys.CACHE_QUERY,
});
