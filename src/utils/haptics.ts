import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

function trigger(feedback: Promise<void>) {
  feedback.catch((error) => {
    if (__DEV__) {
      console.warn("[haptics] não foi possível disparar o feedback tátil", error);
    }
  });
}

const lightTap = () =>
  Platform.OS === "android"
    ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key)
    : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

export function tabPressHaptic() {
  trigger(lightTap());
}

export function keyPressHaptic() {
  trigger(lightTap());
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
