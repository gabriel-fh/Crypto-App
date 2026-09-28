import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { StorageKeys, userStateStorage } from "@/service/storage";

type FavoritesState = {
  ids: string[];
  toggle: (id: string) => void;
  reorder: (orderedIds: string[]) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id],
        })),
      reorder: (orderedIds) =>
        set(({ ids }) => {
          const slots = ids.flatMap((id, index) => (orderedIds.includes(id) ? [index] : []));
          const next = [...ids];
          slots.forEach((slot, index) => {
            next[slot] = orderedIds[index];
          });
          return { ids: next };
        }),
    }),
    {
      name: StorageKeys.USER_FAVORITES,
      storage: createJSONStorage(() => userStateStorage),
      version: 1,
      partialize: ({ ids }) => ({ ids }),
    },
  ),
);

export const useIsFavorite = (id: string) => useFavoritesStore((state) => state.ids.includes(id));

export const useFavoriteIds = () => useFavoritesStore((state) => state.ids);

export const useToggleFavorite = () => useFavoritesStore((state) => state.toggle);

export const useReorderFavorites = () => useFavoritesStore((state) => state.reorder);
