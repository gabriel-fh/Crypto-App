import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";

type SearchResultAnnouncement = {
  isSearching: boolean;
  hasTerm: boolean;
  isRemoteLoading: boolean;
  term: string;
  count: number;
};

// Maior que o SEARCH_DEBOUNCE de propósito, o aviso espera o resultado remoto assentar
const ANNOUNCE_DELAY = 600;

// O leitor de tela não tem como perceber a lista encolhendo, mas anunciar a cada
// tecla atropelaria a digitação, o aviso sai quando o termo para de mudar
export const useSearchResultAnnouncement = ({
  isSearching,
  hasTerm,
  isRemoteLoading,
  term,
  count,
}: SearchResultAnnouncement) => {
  useEffect(() => {
    if (!isSearching || !hasTerm || isRemoteLoading) return;

    const timer = setTimeout(() => {
      AccessibilityInfo.announceForAccessibility(
        count === 0
          ? "Nenhuma moeda encontrada"
          : `${count} ${count === 1 ? "moeda encontrada" : "moedas encontradas"}`,
      );
    }, ANNOUNCE_DELAY);

    return () => clearTimeout(timer);
    // term rearma o timer a cada tecla, inclusive quando a contagem não muda
  }, [isSearching, hasTerm, isRemoteLoading, term, count]);
};
