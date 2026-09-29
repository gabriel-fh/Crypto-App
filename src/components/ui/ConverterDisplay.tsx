import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { colors } from "@/theme/colors";
import type { AlertDirection } from "@/types/alert";

type ConverterDisplayProps = {
  amount: string;
  symbol: string;
  converted: string;
  isLoadingRate?: boolean;
  alert?: boolean;
  direction?: AlertDirection;
  onToggleDirection?: () => void;
};

const DIRECTION_LABEL: Record<AlertDirection, string> = {
  up: "Ao subir",
  down: "Ao descer",
};

const DirectionToggle = ({ direction, onToggle }: { direction: AlertDirection; onToggle?: () => void }) => (
  <TouchableOpacity
    onPress={onToggle}
    activeOpacity={0.7}
    hitSlop={8}
    accessibilityRole="button"
    accessibilityLabel={`Disparar ${DIRECTION_LABEL[direction].toLowerCase()}`}
    accessibilityHint="Alterna entre avisar quando o preço sobe ou desce"
    className="w-32 flex-row items-center justify-between rounded-full border border-outline bg-surface px-3 py-1.5"
  >
    <Text className="font-medium text-sm text-ink-muted" numberOfLines={1}>
      {DIRECTION_LABEL[direction]}
    </Text>
    <MaterialCommunityIcons
      name="menu-down"
      size={18}
      color={colors.ink.muted}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  </TouchableOpacity>
);

const ConverterDisplay = ({
  amount,
  symbol,
  converted,
  isLoadingRate = false,
  alert = false,
  direction = "up",
  onToggleDirection,
}: ConverterDisplayProps) => (
  <View
    className="flex-1 items-center justify-center px-6"
    accessible={!alert}
    accessibilityLiveRegion="polite"
    accessibilityLabel={
      isLoadingRate
        ? `Valor em reais: ${amount}. Carregando a cotação de ${symbol}.`
        : `Valor em reais: ${amount}. Equivalente a ${converted} ${symbol}.`
    }
  >
    {alert ? (
      <DirectionToggle direction={direction} onToggle={onToggleDirection} />
    ) : (
      <Text className="font-semibold text-base text-ink-muted">Digite o valor em reais</Text>
    )}

    <Text className="mt-1.5 font-semibold text-3xl leading-tight text-ink" numberOfLines={1} adjustsFontSizeToFit>
      {amount}
    </Text>

    <View className="mt-2 h-6 justify-center">
      {isLoadingRate ? (
        <ActivityIndicator size="small" color={colors.ink.soft} />
      ) : (
        <Text className="font-semibold text-lg text-ink-soft" numberOfLines={1}>
          {symbol}: {converted}
        </Text>
      )}
    </View>
  </View>
);

export default ConverterDisplay;
