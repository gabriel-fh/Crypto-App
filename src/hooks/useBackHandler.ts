import { useEffect } from "react";
import { BackHandler } from "react-native";

/**
 * Intercepta o voltar nativo do Android enquanto `enabled` estiver ligado, para que
 * ele feche o que está por cima da tela em vez de desfazer a navegação.
 */
export function useBackHandler(enabled: boolean, onBack: () => void) {
  useEffect(() => {
    if (!enabled) return;

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });

    return () => subscription.remove();
  }, [enabled, onBack]);
}
