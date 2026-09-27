import NetInfo from "@react-native-community/netinfo";
import { QueryCache, QueryClient, focusManager, onlineManager } from "@tanstack/react-query";
import { AppState, type AppStateStatus } from "react-native";
import { isApiError } from "./api/errors";
import { showToast } from "@/utils/toast";

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => setOnline(!!state.isConnected)),
);

AppState.addEventListener("change", (status: AppStateStatus) => {
  focusManager.setFocused(status === "active");
});
const queryCache = new QueryCache({
  onError: (error, query) => {
    if (!isApiError(error) || error.kind !== "rate-limit") return;
    if (query.state.data === undefined) return;

    showToast({
      key: "rate-limit",
      icon: "clock",
      message: "Muitas consultas seguidas. Aguarde um instante para atualizar.",
    });
  },
});

export const queryClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 1000 * 60 * 60 * 24,
      retry: (failureCount, error) => {
        if (isApiError(error) && (error.kind === "auth" || error.kind === "not-found" || error.kind === "rate-limit")) {
          return false;
        }
        return failureCount < 2;
      },
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    },
  },
});
