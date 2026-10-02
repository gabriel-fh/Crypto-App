import { cacheStorage, userStorage } from "./mmkv";
import type { AsyncStorage } from "@tanstack/react-query-persist-client";
import type { StateStorage } from "zustand/middleware";

export const cacheQueryStorage: AsyncStorage<string> = {
  getItem: (key) => cacheStorage.getString(key),
  setItem: (key, value) => cacheStorage.set(key, value),
  removeItem: (key) => {
    cacheStorage.remove(key);
  },
};

export const userStateStorage: StateStorage = {
  getItem: (key) => userStorage.getString(key) ?? null,
  setItem: (key, value) => userStorage.set(key, value),
  removeItem: (key) => {
    userStorage.remove(key);
  },
};
