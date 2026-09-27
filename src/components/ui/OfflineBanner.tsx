import Feather from "@expo/vector-icons/Feather";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { Text } from "react-native";
import { useIsOnline } from "@/hooks/useIsOnline";
import { colors } from "@/theme/colors";


const OfflineBanner = () => {
  const isOnline = useIsOnline();

  if (isOnline) return null;

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(180)}
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-2 bg-brand-dark px-4 py-2"
    >
      <Feather name="wifi-off" size={14} color={colors.surface} />
      <Text className="flex-1 font-medium text-xs text-surface">
        Sem internet. Conecte-se para ver os dados atualizados.
      </Text>
    </Animated.View>
  );
};

export default OfflineBanner;
