import { Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import AddAlertButton from "@/components/alerts/AddAlertButton";
import AlertRow from "@/components/alerts/AlertRow";
import SwipeableAlertRow from "@/components/alerts/SwipeableAlertRow";
import StateMessage from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import type { PriceAlert } from "@/types/alert";
import { groupByDay } from "@/utils/alerts";

type AlertsVariant = "screen" | "inline";

type AlertsSectionProps = {
  alerts: PriceAlert[];
  onDelete?: (id: string) => void;
  title?: string;
  variant?: AlertsVariant;
  showCoin?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onCreate?: () => void;
};

const ICON_SIZE = 20;

const InlineEmpty = ({ title, description }: { title: string; description: string }) => (
  <View className="mt-3 items-center gap-1 rounded-2xl border border-outline px-4 py-5">
    <Feather name="bell-off" size={ICON_SIZE} color={colors.ink.subtle} />
    <Text className="text-center font-medium text-sm text-ink">{title}</Text>
    <Text className="text-center font-sans text-xs text-ink-muted">{description}</Text>
  </View>
);

const AlertsSection = ({
  alerts,
  onDelete,
  title = "Alertas",
  variant = "inline",
  showCoin = false,
  emptyTitle = "Nenhum alerta por aqui",
  emptyDescription = "Crie um alerta para avisarmos quando o preço subir ou cair.",
  onCreate,
}: AlertsSectionProps) => {
  const days = groupByDay(alerts);
  const isEmptyScreen = days.length === 0 && variant === "screen";

  return (
    <View className={`px-4 pb-6 pt-4 ${isEmptyScreen ? "flex-1" : ""}`}>
      {variant === "inline" ? (
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-xl text-ink" accessibilityRole="header">
            {title}
          </Text>

          {onCreate ? <AddAlertButton onPress={onCreate} /> : null}
        </View>
      ) : null}

      {days.length === 0 ? (
        variant === "screen" ? (
          <StateMessage
            icon="bell-off"
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={onCreate ? "Criar alerta" : undefined}
            onAction={onCreate}
          />
        ) : (
          <InlineEmpty title={emptyTitle} description={emptyDescription} />
        )
      ) : (
        days.map((day) => (
          <View key={day.label} className="pt-3">
            <Text className="font-medium text-sm text-ink-subtle">{day.label}</Text>
            {day.alerts.map((alert) =>
              onDelete ? (
                <SwipeableAlertRow key={alert.id} alert={alert} showCoin={showCoin} onDelete={onDelete} />
              ) : (
                <AlertRow key={alert.id} alert={alert} showCoin={showCoin} />
              ),
            )}
          </View>
        ))
      )}
    </View>
  );
};

export default AlertsSection;
