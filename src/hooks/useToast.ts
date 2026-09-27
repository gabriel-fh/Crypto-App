import { getToast, subscribeToToast } from "@/utils/toast";
import { useSyncExternalStore } from "react";

export const useToast = () => useSyncExternalStore(subscribeToToast, getToast);
