import { useNavigation } from "expo-router";
import { useEffect, type RefObject } from "react";

type ScrollableRef = {
  scrollToOffset?: (params: { offset: number; animated?: boolean }) => void;
  scrollTo?: (params: { y?: number; animated?: boolean }) => void;
};

type TabPressCapable = {
  addListener: (type: "tabPress", callback: () => void) => () => void;
  isFocused: () => boolean;
};

export function useTabPressScrollToTop<T extends ScrollableRef>(ref: RefObject<T | null>) {
  const navigation = useNavigation() as unknown as TabPressCapable;

  useEffect(() => {
    return navigation.addListener("tabPress", () => {
      if (!navigation.isFocused()) return;

      const list = ref.current;
      if (!list) return;

      if (list.scrollToOffset) {
        list.scrollToOffset({ offset: 0, animated: true });
      } else {
        list.scrollTo?.({ y: 0, animated: true });
      }
    });
  }, [navigation, ref]);
}
