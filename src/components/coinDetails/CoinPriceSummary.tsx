import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "@/theme/colors";
import { formatCurrency, formatPercent, formatSignedDecimal } from "@/utils/format";

type CoinPriceSummaryProps = {
  price?: number;
  change?: number | null;
  changePercentage?: number | null;
  isChangeLoading?: boolean;
};

const CoinPriceSummary = ({ price, change, changePercentage, isChangeLoading = false }: CoinPriceSummaryProps) => {
  const isUp = (changePercentage ?? change ?? 0) >= 0;
  const changeLabel = [
    isUp ? "Alta de" : "Queda de",
    change != null ? formatCurrency(Math.abs(change)) : null,
    changePercentage != null ? `${formatPercent(Math.abs(changePercentage))} no período` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <View className="flex-row flex-wrap items-baseline gap-x-2 px-4 pb-3 pt-1">
      {price != null ? (
        <Text
          className="shrink font-bold text-[25px] text-ink"
          numberOfLines={1}
          accessibilityLabel={`Preço atual ${formatCurrency(price)}`}
        >
          {formatCurrency(price)}
        </Text>
      ) : (
        <View className="h-8 w-44 rounded-md bg-outline" accessible accessibilityLabel="Carregando o preço" />
      )}

      {isChangeLoading ? (
        <ActivityIndicator
          size="small"
          color={colors.ink.muted}
          className="self-center"
          accessibilityLabel="Carregando variação do período"
        />
      ) : (
        (change != null || changePercentage != null) && (
          <Text className={`font-medium text-base ${isUp ? "text-up" : "text-down"}`} accessibilityLabel={changeLabel}>
            {change != null && formatSignedDecimal(change)}
            {change != null && changePercentage != null && " "}
            {changePercentage != null && `(${formatPercent(changePercentage)})`}
          </Text>
        )
      )}
    </View>
  );
};

export default CoinPriceSummary;
