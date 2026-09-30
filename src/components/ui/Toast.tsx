import Feather from "@expo/vector-icons/Feather";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp, LinearTransition } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { getToasts, hideToast, subscribeToToast, type Toast as ToastData } from "@/utils/toast";
import { useSyncExternalStore } from "react";

const ToastCard = ({ toast }: { toast: ToastData }) => {
  const dismiss = () => hideToast(toast.key);

  const handlePress = () => {
    toast.onPress?.();
    dismiss();
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(180)}
      layout={LinearTransition.duration(180)}
    >
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={toast.onPress ? `${toast.message}. Toque para abrir.` : "Fechar aviso"}
        className="flex-row items-center gap-2 rounded-xl bg-brand-dark px-4 py-3"
      >
        {toast.icon ? <Feather name={toast.icon} size={20} color={colors.surface} /> : null}
        <Text className="flex-1 font-medium text-sm text-surface">{toast.message}</Text>
      </Pressable>
    </Animated.View>
  );
};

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
