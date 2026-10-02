import { Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "@/theme/colors";
import type { PriceAlert } from "@/types/alert";
import { formatSignedCurrency, formatSignedPercent } from "@/utils/format";

export type AlertRowProps = {
  alert: PriceAlert;
  showCoin: boolean;
};

const ICON_SIZE = 20;

const AlertRow = ({ alert, showCoin }: AlertRowProps) => {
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

export default AlertRow;
