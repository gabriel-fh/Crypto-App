import { TouchableOpacity } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/theme/colors";

type ScrollToTopButtonProps = {
  visible: boolean;
  onPress: () => void;
};

const ScrollToTopButton = ({ visible, onPress }: ScrollToTopButtonProps) => {
  const insets = useSafeAreaInsets();

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(150)}
      pointerEvents="box-none"
      className="absolute inset-x-0 items-center"
      style={{ bottom: insets.bottom + 16 }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Voltar ao topo da lista"
        className="h-11 w-11 items-center justify-center rounded-full border border-outline bg-surface shadow-md"
      >
        <MaterialCommunityIcons name="chevron-up" size={24} color={colors.ink.soft} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default ScrollToTopButton;
