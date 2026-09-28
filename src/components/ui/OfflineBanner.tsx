import { useEffect, useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { Text } from "react-native";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useDataAge } from "@/store/dataAge.store";
import { colors } from "@/theme/colors";
import { formatDataAge } from "@/utils/dataAge";

const AGE_LABEL_INTERVAL = 60_000;

const OfflineBanner = () => {
  const isOnline = useIsOnline();
  const updatedAt = useDataAge();
  const [, setTick] = useState(0);

  const showsAge = !isOnline && updatedAt != null;

  useEffect(() => {
    if (!showsAge) return;
    const interval = setInterval(() => setTick((tick) => tick + 1), AGE_LABEL_INTERVAL);
    return () => clearInterval(interval);
  }, [showsAge]);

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
        {updatedAt != null
          ? `Sem internet. Dados ${formatDataAge(updatedAt)}.`
          : "Sem internet. Conecte-se para ver os dados atualizados."}
      </Text>
    </Animated.View>
  );
};

export default OfflineBanner;
