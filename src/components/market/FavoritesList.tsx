import { useCallback, useMemo, useState } from "react";
import { RefreshControl } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import ReorderableList, { reorderItems, type ReorderableListReorderEvent } from "react-native-reorderable-list";
import { scheduleOnRN } from "react-native-worklets";
import DraggableCoincard from "@/components/market/DraggableCoincard";
import { coinKeyExtractor } from "@/components/ui/Coincard";
import { useReorderFavorites } from "@/store/favorites.store";
import { refreshControlTheme } from "@/theme/refreshControl";
import type { Coin } from "@/types/coin";
import { dragEndHaptic } from "@/utils/haptics";

const DRAG_LONG_PRESS_MS = 520;

const listStyle = { flex: 1 };

const contentContainerStyle = { paddingTop: 16, paddingBottom: 4 };

type FavoritesListProps = {
  coins: Coin[];
  onPressCoin: (coin: Coin) => void;
  refresh: () => void;
  isRefreshing: boolean;
};

const FavoritesList = ({ coins, onPressCoin, refresh, isRefreshing }: FavoritesListProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const reorderFavorites = useReorderFavorites();

  // A lib encadeia os próprios handlers no gesto recebido, mutando o objeto.
  // sendo asim, ele nasce aqui com um gesto novo a cada montagem da lista.
  const panGesture = useMemo(() => Gesture.Pan().activateAfterLongPress(DRAG_LONG_PRESS_MS), []);

  const renderItem = useCallback(
    ({ item }: { item: Coin }) => <DraggableCoincard coin={item} onPress={onPressCoin} />,
    [onPressCoin],
  );

  const onReorder = useCallback(
    ({ from, to }: ReorderableListReorderEvent) => {
      dragEndHaptic();
      reorderFavorites(
        reorderItems(
          coins.map((coin) => coin.id),
          from,
          to,
        ),
      );
    },
    [coins, reorderFavorites],
  );

  const onDragStart = useCallback(() => {
    "worklet";
    scheduleOnRN(setIsDragging, true);
  }, []);

  const onDragEnd = useCallback(() => {
    "worklet";
    scheduleOnRN(setIsDragging, false);
  }, []);

  return (
    <ReorderableList
      style={listStyle}
      data={coins}
      keyExtractor={coinKeyExtractor}
      renderItem={renderItem}
      onReorder={onReorder}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      panGesture={panGesture}
      contentContainerStyle={contentContainerStyle}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} enabled={!isDragging} {...refreshControlTheme} />
      }
    />
  );
};

export default FavoritesList;
