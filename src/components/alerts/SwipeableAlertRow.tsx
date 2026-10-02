import { TouchableOpacity, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import AlertRow, { type AlertRowProps } from "@/components/alerts/AlertRow";
import { colors } from "@/theme/colors";

type SwipeableAlertRowProps = AlertRowProps & {
  onDelete: (id: string) => void;
};

const DeleteAction = ({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    accessibilityRole="button"
    accessibilityLabel="Excluir alerta"
    className="my-1 ml-3 w-16 items-center justify-center bg-down-accent"
  >
    <Feather name="trash-2" size={20} color={colors.surface} />
  </TouchableOpacity>
);

const SwipeableAlertRow = ({ alert, showCoin, onDelete }: SwipeableAlertRowProps) => (
  <ReanimatedSwipeable
    friction={2}
    rightThreshold={40}
    overshootRight={false}
    dragOffsetFromRightEdge={20}
    renderRightActions={() => <DeleteAction onPress={() => onDelete(alert.id)} />}
  >
    <View className="bg-background">
      <AlertRow alert={alert} showCoin={showCoin} />
    </View>
  </ReanimatedSwipeable>
);

export default SwipeableAlertRow;
