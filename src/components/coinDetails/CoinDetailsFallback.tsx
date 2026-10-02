import { View } from "react-native";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import LoadingState from "@/components/ui/LoadingState";
import { QueryStateMessage } from "@/components/ui/StateMessage";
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
      <LoadingState label="Carregando a moeda" />
    ) : (
      <QueryStateMessage state={state === "ok" ? "error-empty" : state} onRetry={onRetry} />
    )}
  </View>
);

export default CoinDetailsFallback;
