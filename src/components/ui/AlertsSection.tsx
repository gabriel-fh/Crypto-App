import Feather from "@expo/vector-icons/Feather";
import { Text, TouchableOpacity, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import StateMessage from "@/components/ui/StateMessage";
import { colors } from "@/theme/colors";
import type { PriceAlert } from "@/types/alert";
import { formatDayLabel, formatSignedCurrency, formatSignedPercent } from "@/utils/format";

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
  const target = formatSignedCurrency(isUp ? alert.targetChange : -alert.targetChange);

  const triggered =
    alert.triggeredPrice == null
      ? null
      : {
          change: formatSignedCurrency(alert.triggeredPrice - alert.createdPrice),
          percentage: formatSignedPercent(((alert.triggeredPrice - alert.createdPrice) / alert.createdPrice) * 100),
        };

  const title = triggered ? (isUp ? "Preço aumentou" : "Preço diminuiu") : isUp ? "Ao subir" : "Ao descer";
  // A variação pedida no subtitulo e o que liga a linha ao alerta que a originou.
  const subtitle = triggered ? `${coin} · pedido ${target}` : coin;

  return (
    <View
      className="flex-row items-center gap-3 py-3"
      accessible
      accessibilityLabel={
        triggered
          ? `${coin}: ${title} ${triggered.percentage}, ${triggered.change}. Variação pedida de ${target}.`
          : `${coin}: avisar ${title.toLowerCase()} ${target}`
      }
    >
      <View className="w-6 items-center">
        <Feather name={isUp ? "arrow-up" : "arrow-down"} size={ICON_SIZE} color={colors.ink.DEFAULT} />
      </View>

      <View className="min-w-0 flex-1">
        <Text className="font-medium text-base leading-tight text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="mt-0.5 font-sans text-xs text-ink-muted" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <View className="shrink-0 items-end">
        <Text className={`font-medium text-base leading-tight ${isUp ? "text-up" : "text-down"}`} numberOfLines={1}>
          {triggered ? triggered.change : target}
        </Text>
        {triggered ? (
          <Text className="mt-0.5 font-sans text-[13px] text-ink-muted" numberOfLines={1}>
            {triggered.percentage}
          </Text>
        ) : null}
      </View>
    </View>
  );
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

const SwipeableAlertRow = ({
  alert,
  showCoin,
  onDelete,
}: {
  alert: PriceAlert;
  showCoin: boolean;
  onDelete: (id: string) => void;
}) => (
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

export const AddAlertButton = ({ onPress, large = false }: { onPress: () => void; large?: boolean }) => (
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
