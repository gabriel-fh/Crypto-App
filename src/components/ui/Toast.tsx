import { useSyncExternalStore } from "react";
import { Pressable, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import Animated, { FadeInUp, FadeOutUp, LinearTransition } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { getToasts, hideToast, subscribeToToast, type Toast as ToastData } from "@/utils/toast";

cssInterop(Image, { className: "style" });

// Tons mais claros: sobre o cartão escuro, o verde e o vermelho base perdem contraste.
const TREND_COLOR = { up: colors.up.accent, down: colors.down.accent };

const ToastCard = ({ toast }: { toast: ToastData }) => (
  <Animated.View
    entering={FadeInUp.duration(220)}
    exiting={FadeOutUp.duration(180)}
    layout={LinearTransition.duration(180)}
  >
    <Pressable
      onPress={() => hideToast(toast.key)}
      accessibilityRole="button"
      accessibilityLabel="Fechar aviso"
      className="flex-row items-center gap-2.5 rounded-xl bg-brand-dark px-4 py-3"
    >
      {toast.image ? (
        <Image
          source={{ uri: toast.image }}
          className="h-7 w-7 rounded-full"
          contentFit="contain"
          cachePolicy="memory-disk"
        />
      ) : toast.icon ? (
        <Feather name={toast.icon} size={20} color={colors.surface} />
      ) : null}

      <Text className="flex-1 font-medium text-sm text-surface">{toast.message}</Text>

      {toast.trend ? (
        <Feather
          name={toast.trend === "up" ? "trending-up" : "trending-down"}
          size={20}
          color={TREND_COLOR[toast.trend]}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ) : null}
    </Pressable>
  </Animated.View>
);

const Toast = () => {
  const toasts = useSyncExternalStore(subscribeToToast, getToasts);

  if (toasts.length === 0) return null;

  return (
    <View className="absolute inset-x-0 top-7 z-10 gap-2 px-4 pt-2" accessibilityLiveRegion="polite">
      {toasts.map((toast) => (
        <ToastCard key={toast.key} toast={toast} />
      ))}
    </View>
  );
};

export default Toast;
