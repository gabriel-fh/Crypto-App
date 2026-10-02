import { useCallback, useState } from "react";
import { useBackHandler } from "@/hooks/useBackHandler";

export type SearchMode = {
  isSearching: boolean;
  term: string;
};

export const useSearchMode = () => {
  const [isSearching, setIsSearching] = useState(false);
  const [term, setTerm] = useState("");

  const openSearch = useCallback(() => setIsSearching(true), []);

  const closeSearch = useCallback(() => {
    setIsSearching(false);
    setTerm("");
  }, []);

  const clearTerm = useCallback(() => setTerm(""), []);

  useBackHandler(isSearching, closeSearch);

  return { isSearching, term, setTerm, openSearch, closeSearch, clearTerm };
};
