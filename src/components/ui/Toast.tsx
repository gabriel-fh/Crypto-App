import Feather from "@expo/vector-icons/Feather";
import { Pressable, Text } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { getToast, hideToast, subscribeToToast } from "@/utils/toast";
import { useSyncExternalStore } from "react";

const Toast = () => {
  const toast = useSyncExternalStore(subscribeToToast, getToast);

  if (toast === null) return null;

  const handlePress = () => {
    toast.onPress?.();
    hideToast();
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(180)}
      accessibilityLiveRegion="polite"
      className="absolute inset-x-0 top-7 z-10 px-4 pt-2"
    >
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={toast.onPress ? `${toast.message}. Toque para abrir.` : "Fechar aviso"}
        className="flex-row items-center gap-2 rounded-xl bg-brand-dark px-4 py-3"
      >
        {toast.icon ? <Feather name={toast.icon} size={20} color={colors.surface} /> : null}
        <Text className="flex-1 font-medium text-sm text-surface">
          {toast.message}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

export default Toast;
