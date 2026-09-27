import type { ErrorBoundaryProps } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import StateMessage from "@/components/ui/StateMessage";

type RouteErrorFallbackProps = ErrorBoundaryProps & {
  applyTopInset?: boolean;
};


const RouteErrorFallback = ({ error, retry, applyTopInset = false }: RouteErrorFallbackProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background" style={applyTopInset ? { paddingTop: insets.top } : undefined}>
      <StateMessage
        icon="alert-triangle"
        title="Algo deu errado"
        description={__DEV__ ? error.message : "Não conseguimos exibir esta tela. Tente novamente."}
        actionLabel="Tentar de novo"
        onAction={retry}
      />
    </View>
  );
};

export default RouteErrorFallback;
