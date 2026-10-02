import { ActivityIndicator, View } from "react-native";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import type { QueryState } from "@/utils/queryState";

type CoinDetailsFallbackProps = {
  state: QueryState;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onRetry: () => void;
};

const CoinDetailsFallback = ({ state, isFavorite, onToggleFavorite, onRetry }: CoinDetailsFallbackProps) => (
  <View className="flex-1">
    <CoinDetailsHeader isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
    {state === "loading" ? (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator
          color={colors.primary.DEFAULT}
          accessibilityLabel="Carregando a moeda"
          accessibilityLiveRegion="polite"
        />
      </View>
    ) : (
      <QueryStateMessage state={state === "ok" ? "error-empty" : state} onRetry={onRetry} />
    )}
  </View>
);

export default CoinDetailsFallback;
