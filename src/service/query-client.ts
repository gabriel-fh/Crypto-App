import NetInfo from "@react-native-community/netinfo";
import { QueryCache, QueryClient, focusManager, onlineManager } from "@tanstack/react-query";
import { AppState, type AppStateStatus } from "react-native";
import { isApiError } from "./api/errors";
import { showToast } from "@/utils/toast";
import { collapseMarketsToFirstPage } from "./queries/coins.queries";

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => setOnline(!!state.isConnected)),
);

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

// Navegar entre telas não refaz requisição, e é o mesmo limite que o refresh
// automático de entrada na tela usa pra decidir se o cache já envelheceu.
export const QUERY_STALE_TIME = 60_000;

export const queryClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME,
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

// Ausência curta não mexe na lista. Acima disso o descarte compensa o salto,
// porque revalidar as páginas abertas seria uma requisição cada.
const COLLAPSE_AFTER_AWAY = 5 * 60_000;

const collapseListeners = new Set<() => void>();

export const onMarketsCollapsed = (listener: () => void) => {
  collapseListeners.add(listener);
  return () => {
    collapseListeners.delete(listener);
  };
};

let awayAt: number | null = null;

AppState.addEventListener("change", (status: AppStateStatus) => {
  if (status !== "active") {
    awayAt = awayAt ?? Date.now();
  } else {
    const away = awayAt == null ? 0 : Date.now() - awayAt;
    awayAt = null;

    if (away >= COLLAPSE_AFTER_AWAY) {
      collapseMarketsToFirstPage(queryClient);
      collapseListeners.forEach((listener) => listener());
    }
  }

  focusManager.setFocused(status === "active");
});
