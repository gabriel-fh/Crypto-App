import NetInfo from "@react-native-community/netinfo";
import { QueryCache, QueryClient, focusManager, onlineManager } from "@tanstack/react-query";
import { AppState, type AppStateStatus } from "react-native";
import { isApiError } from "./api/errors";
import { showToast } from "@/utils/toast";
import { collapseMarketsToFirstPage } from "./queries/coins.queries";
import { DATA_STALE_TIME } from "@/constants/api";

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

export const queryClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      staleTime: DATA_STALE_TIME,
      // A volta do background é tratada abaixo, por tempo fora, e não pelo staleTime:
      // um piscar de olhos no background não é motivo pra refazer tudo.
      refetchOnWindowFocus: false,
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

// Tempo fora que torna o dado na tela suspeito o bastante pra revalidar na volta,
// independente do staleTime: é o caso em que o usuário não pode ficar vendo cache.
const RESUME_REFRESH_AFTER = 60_000;

const collapseListeners = new Set<() => void>();

export const onMarketsCollapsed = (listener: () => void) => {
  collapseListeners.add(listener);
  return () => {
    collapseListeners.delete(listener);
  };
};

// Abrir o app do zero não passa pelo AppState, então quem decide é a idade do que
// veio do disco: sem isso o cache restaurado ficaria na tela até vencer o staleTime.
export const invalidateStaleRestored = () => {
  queryClient.invalidateQueries({
    predicate: (query) => Date.now() - query.state.dataUpdatedAt >= RESUME_REFRESH_AFTER,
  });
};

let awayAt: number | null = null;

AppState.addEventListener("change", (status: AppStateStatus) => {
  if (status !== "active") {
    awayAt = awayAt ?? Date.now();
  } else {
    const away = awayAt == null ? 0 : Date.now() - awayAt;
    awayAt = null;

    if (away >= RESUME_REFRESH_AFTER) {
      // Descartar as páginas extras deixa a revalidação em uma requisição só, em troca
      // da lista voltar ao topo: depois de um tempo fora, a posição antiga não vale
      // uma requisição por página aberta.
      collapseMarketsToFirstPage(queryClient);
      collapseListeners.forEach((listener) => listener());

      // Só o que está montado busca de novo; o resto fica marcado pra revalidar
      // quando a tela dele abrir.
      queryClient.invalidateQueries({ refetchType: "active" });
    }
  }

  focusManager.setFocused(status === "active");
});
