import type { AsyncStorage } from "@tanstack/query-persist-client-core";
import { cacheStorage } from "./mmkv";

export const cacheQueryStorage: AsyncStorage<string> = {
  getItem: (key) => cacheStorage.getString(key),
  setItem: (key, value) => cacheStorage.set(key, value),
  removeItem: (key) => {
    cacheStorage.remove(key);
  },
};
