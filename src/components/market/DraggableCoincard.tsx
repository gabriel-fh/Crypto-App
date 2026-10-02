import { useCallback } from "react";
import { useReorderableDrag } from "react-native-reorderable-list";
import Coincard from "@/components/ui/Coincard";
import type { Coin } from "@/types/coin";
import { dragStartHaptic } from "@/utils/haptics";

type DraggableCoincardProps = {
  coin: Coin;
  onPress: (coin: Coin) => void;
};

const DraggableCoincard = ({ coin, onPress }: DraggableCoincardProps) => {
  const drag = useReorderableDrag();

  const onLongPress = useCallback(() => {
    dragStartHaptic();
    drag();
  }, [drag]);

  return <Coincard coin={coin} draggable onPress={onPress} onLongPress={onLongPress} />;
};

export default DraggableCoincard;
