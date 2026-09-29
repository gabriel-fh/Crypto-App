import Feather from "@expo/vector-icons/Feather";
import { Text, TouchableOpacity, View } from "react-native";
import StateMessage from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import type { PriceAlert } from "@/types/alert";
import { formatCurrency, formatDayLabel, formatSignedCurrency, formatSignedPercent } from "@/utils/format";

type AlertsVariant = "screen" | "inline";

type AlertsSectionProps = {
  alerts: PriceAlert[];
  title?: string;
  variant?: AlertsVariant;
  showCoin?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onCreate?: () => void;
};

type AlertDay = {
  label: string;
  alerts: PriceAlert[];
};

const ICON_SIZE = 20;

// Um alerta disparado se organiza pela data do disparo; um pendente, pela data em que foi criado.
const alertDate = (alert: PriceAlert) => alert.triggeredAt ?? alert.createdAt;

// Mais recentes primeiro, agrupados por esse dia.
const groupByDay = (alerts: PriceAlert[]): AlertDay[] => {
  const days = new Map<string, PriceAlert[]>();

  [...alerts]
    .sort((a, b) => Date.parse(alertDate(b)) - Date.parse(alertDate(a)))
    .forEach((alert) => {
      const label = formatDayLabel(alertDate(alert));
      const day = days.get(label);
      if (day) day.push(alert);
      else days.set(label, [alert]);
    });

  return [...days].map(([label, dayAlerts]) => ({ label, alerts: dayAlerts }));
};

const AlertRow = ({ alert, showCoin }: { alert: PriceAlert; showCoin: boolean }) => {
  const coin = showCoin ? alert.coinName : alert.coinSymbol.toUpperCase();
  const isUp = alert.direction === "up";

  const triggered =
    alert.triggeredPrice == null
      ? null
      : {
          change: alert.triggeredPrice - alert.createdPrice,
          percentage: ((alert.triggeredPrice - alert.createdPrice) / alert.createdPrice) * 100,
        };

  const title = triggered ? (isUp ? "Preço aumentou" : "Preço diminuiu") : isUp ? "Ao subir" : "Ao descer";
  const value = triggered ? formatSignedCurrency(triggered.change) : formatCurrency(alert.targetPrice);
  const subtitle = triggered ? formatSignedPercent(triggered.percentage) : coin;

  return (
    <View
      className="flex-row items-center gap-3 py-3"
      accessible
      accessibilityLabel={
        triggered ? `${coin}: ${title} ${subtitle}, ${value}` : `${coin}: avisar ${title.toLowerCase()} de ${value}`
      }
    >
      <View className="w-6 items-center">
        <Feather name={isUp ? "arrow-up" : "arrow-down"} size={ICON_SIZE} color={colors.ink.DEFAULT} />
      </View>

      <View className="flex-1">
        <Text className="font-medium text-base text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="font-sans text-xs text-ink-muted" numberOfLines={1}>
          {triggered && showCoin ? `${coin} · ${subtitle}` : subtitle}
        </Text>
      </View>

      <Text className={`font-medium text-base ${isUp ? "text-up" : "text-down"}`} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
};

const InlineEmpty = ({ title, description }: { title: string; description: string }) => (
  <View className="mt-3 items-center gap-1 rounded-2xl border border-outline px-4 py-5">
    <Feather name="bell-off" size={ICON_SIZE} color={colors.ink.subtle} />
    <Text className="text-center font-medium text-sm text-ink">{title}</Text>
    <Text className="text-center font-sans text-xs text-ink-muted">{description}</Text>
  </View>
);

const AlertsSection = ({
  alerts,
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
            className={`items-center justify-center rounded-full bg-primary ${
              variant === "screen" ? "h-10 w-10" : "h-9 w-9"
            }`}
          >
            <Feather name="plus" size={variant === "screen" ? 22 : 20} color={colors.surface} />
          </TouchableOpacity>
        ) : null}
      </View>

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
