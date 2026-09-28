import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

function trigger(feedback: Promise<void>) {
  feedback.catch((error) => {
    if (__DEV__) {
      console.warn("[haptics] não foi possível disparar o feedback tátil", error);
    }
  });
}

export function tabPressHaptic() {
  trigger(
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  );
}

export function dragStartHaptic() {
  trigger(
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  );
}

export function dragEndHaptic() {
  trigger(
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  );
}
