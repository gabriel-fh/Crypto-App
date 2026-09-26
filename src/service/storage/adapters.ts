import type { AsyncStorage } from "@tanstack/react-query-persist-client";
import { cacheStorage } from "./mmkv";

export const cacheQueryStorage: AsyncStorage<string> = {
  getItem: (key) => cacheStorage.getString(key),
  setItem: (key, value) => cacheStorage.set(key, value),
  removeItem: (key) => {
    cacheStorage.remove(key);
  },
};
