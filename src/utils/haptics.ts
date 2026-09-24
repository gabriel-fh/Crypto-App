import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export function tabPressHaptic() {
  const feedback =
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  feedback.catch((error) => {
    if (__DEV__) {
      console.warn("[haptics] não foi possível disparar o feedback tátil", error);
    }
  });
}
