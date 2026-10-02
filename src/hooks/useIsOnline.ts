import { useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";

const subscribe = (onStoreChange: () => void) => onlineManager.subscribe(onStoreChange);

const getSnapshot = () => onlineManager.isOnline();

export const useIsOnline = () => useSyncExternalStore(subscribe, getSnapshot);
