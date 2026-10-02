import { createMMKV } from "react-native-mmkv";

export const cacheStorage = createMMKV({ id: "crypto-app.cache", compareBeforeSet: true });

export const userStorage = createMMKV({ id: "crypto-app.user" });
