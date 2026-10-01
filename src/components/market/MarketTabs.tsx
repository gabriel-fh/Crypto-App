import { useEffect, useRef, type ReactNode } from "react";
import { View, Text, Pressable, LayoutChangeEvent } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from "react-native-reanimated";
import type { MarketTab } from "@/types/market";

type Layout = { x: number; width: number };

type MarketTabsProps = {
  value: MarketTab;
  onChange: (tab: MarketTab) => void;
  action?: ReactNode;
};

const MARKET_TABS: { key: MarketTab; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "gainers", label: "Alta" },
  { key: "losers", label: "Baixa" },
  { key: "favorites", label: "Favoritas" },
];

const TIMING = { duration: 280, easing: Easing.bezier(0.25, 0.1, 0.25, 1) };

const MarketTabs = ({ value, onChange, action }: MarketTabsProps) => {
  const layouts = useRef<Partial<Record<MarketTab, Layout>>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  function handleLayout(key: MarketTab, e: LayoutChangeEvent) {
    const { x: lx, width: lw } = e.nativeEvent.layout;
    layouts.current[key] = { x: lx, width: lw };

    if (key === value) {
      x.value = lx;
      width.value = lw;
    }
  }

  useEffect(() => {
    const layout = layouts.current[value];
    if (!layout) return;
    x.value = withTiming(layout.x, TIMING);
    width.value = withTiming(layout.width, TIMING);
  }, [value, x, width]);

  const indicatorStyle = useAnimatedStyle(() => ({
    width: width.value,
    transform: [{ translateX: x.value }],
  }));

  return (
    <View className="mx-4 border-b border-outline">
      <Text className="font-semibold text-2xl text-ink my-3" numberOfLines={1} accessibilityRole="header">
        Moedas
      </Text>
      <View className="flex-row items-end justify-between">
        <View className="flex-row gap-7" accessibilityRole="tablist">
          {MARKET_TABS.map((tab) => {
            const active = tab.key === value;
            return (
              <Pressable
                key={tab.key}
                onPress={() => onChange(tab.key)}
                onLayout={(e) => handleLayout(tab.key, e)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: active }}
                className="pb-1.5"
              >
                <Text className={`font-semibold ${active ? "text-primary" : "text-ink-muted"}`}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {action}
      </View>

      <Animated.View
        className="absolute -bottom-px left-0 h-[3px] rounded-sm bg-primary"
        style={indicatorStyle}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </View>
  );
};

export default MarketTabs;
