import { TouchableOpacity } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "@/theme/colors";

type AddAlertButtonProps = {
  onPress: () => void;
  large?: boolean;
};

const AddAlertButton = ({ onPress, large = false }: AddAlertButtonProps) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    hitSlop={8}
    accessibilityRole="button"
    accessibilityLabel="Criar alerta"
    className={`items-center justify-center rounded-full bg-primary ${large ? "h-10 w-10" : "h-9 w-9"}`}
  >
    <Feather name="plus" size={large ? 22 : 20} color={colors.surface} />
  </TouchableOpacity>
);

export default AddAlertButton;
