import Feather from "@expo/vector-icons/Feather";
import { Text, TouchableOpacity, View } from "react-native";
import StateMessage from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import type { PriceAlert } from "@/types/alert";
import { formatDayLabel, formatSignedCurrency, formatSignedPercent } from "@/utils/format";

type AlertsSectionProps = {
  alerts: PriceAlert[];
  title?: string;
  showCoin?: boolean;
  emptyDescription?: string;
  onCreate?: () => void;
};

type AlertDay = {
  label: string;
  alerts: PriceAlert[];
};

const ICON_SIZE = 20;

// Mais recentes primeiro, agrupados pelo dia em que dispararam.
const groupByDay = (alerts: PriceAlert[]): AlertDay[] => {
  const days = new Map<string, PriceAlert[]>();

  [...alerts]
    .sort((a, b) => Date.parse(b.triggeredAt) - Date.parse(a.triggeredAt))
    .forEach((alert) => {
      const label = formatDayLabel(alert.triggeredAt);
      const day = days.get(label);
      if (day) day.push(alert);
      else days.set(label, [alert]);
    });

  return [...days].map(([label, dayAlerts]) => ({ label, alerts: dayAlerts }));
};

const AlertRow = ({ alert, showCoin }: { alert: PriceAlert; showCoin: boolean }) => {
  const isUp = alert.changeValue >= 0;
  const title = isUp ? "Preço aumentou" : "Preço diminuiu";
  const percentage = formatSignedPercent(alert.changePercentage);
  const value = formatSignedCurrency(alert.changeValue);

  return (
    <View
      className="flex-row items-center gap-3 py-3"
      accessible
      accessibilityLabel={`${showCoin ? `${alert.coinName}: ` : ""}${title} ${percentage}, ${value}`}
    >
      <View className="w-6 items-center">
        <Feather name={isUp ? "arrow-up" : "arrow-down"} size={ICON_SIZE} color={colors.ink.DEFAULT} />
      </View>

      <View className="flex-1">
        <Text className="font-medium text-base text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="font-sans text-xs text-ink-muted" numberOfLines={1}>
          {showCoin ? `${alert.coinName} · ${percentage}` : percentage}
        </Text>
      </View>

      <Text className={`font-medium text-base ${isUp ? "text-up" : "text-down"}`} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
};

const AlertsSection = ({
  alerts,
  title = "Alertas",
  showCoin = false,
  emptyDescription = "Crie um alerta para avisarmos quando o preço subir ou cair.",
  onCreate,
}: AlertsSectionProps) => {
  const days = groupByDay(alerts);

  return (
    <View className="px-4 pb-6 pt-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-semibold text-xl text-ink" accessibilityRole="header">
          {title}
        </Text>

        {onCreate ? (
          <TouchableOpacity
            onPress={onCreate}
            activeOpacity={0.7}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Criar alerta"
            className="h-10 w-10 items-center justify-center rounded-full bg-primary"
          >
            <Feather name="plus" size={22} color={colors.surface} />
          </TouchableOpacity>
        ) : null}
      </View>

      {days.length === 0 ? (
        <View className="py-8">
          <StateMessage
            icon="bell-off"
            title="Nenhum alerta por aqui"
            description={emptyDescription}
            actionLabel={onCreate ? "Criar alerta" : undefined}
            onAction={onCreate}
          />
        </View>
      ) : (
        days.map((day) => (
          <View key={day.label} className="pt-3">
            <Text className="font-medium text-sm text-ink-subtle">{day.label}</Text>
            {day.alerts.map((alert) => (
              <AlertRow key={alert.id} alert={alert} showCoin={showCoin} />
            ))}
          </View>
        ))
      )}
    </View>
  );
};

export default AlertsSection;
