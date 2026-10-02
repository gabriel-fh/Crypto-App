import { ActivityIndicator, View } from "react-native";
import { colors } from "@/theme/colors";

type LoadingStateProps = {
  label: string;
  height?: number;
};

const FILL = { flex: 1 };

const FOOTER_STYLE = { marginVertical: 16 };

/** Carregando mais itens no fim de uma lista que já tem conteúdo na tela. */
export const ListFooterLoader = ({ label }: { label: string }) => (
  <ActivityIndicator style={FOOTER_STYLE} accessible accessibilityLabel={label} />
);

// Os gráficos passam a altura fixa deles: ocupar a tela inteira faria o conteúdo
// abaixo saltar quando o gráfico chegasse.
const LoadingState = ({ label, height }: LoadingStateProps) => (
  <View style={height == null ? FILL : { height }} className="items-center justify-center">
    <ActivityIndicator color={colors.primary.DEFAULT} accessibilityLabel={label} accessibilityLiveRegion="polite" />
  </View>
);

export default LoadingState;
