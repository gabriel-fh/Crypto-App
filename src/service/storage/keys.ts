export const StorageKeys = {
  USER_FAVORITES: "user.favorites",
  USER_ALERTS: "user.alerts",
  CACHE_QUERY: "cache.query",
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];

export const STORAGE_SCHEMA_VERSION = "5";
