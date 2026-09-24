import { formatCurrency, formatPercent, formatSignedDecimal } from "@/utils/format";
import { Text, View } from "react-native";

type CoinPriceSummaryProps = {
  price?: number;
  change?: number | null;
  changePercentage?: number | null;
};

const CoinPriceSummary = ({ price, change, changePercentage }: CoinPriceSummaryProps) => {
  const isUp = (changePercentage ?? change ?? 0) >= 0;

  return (
    <View className="flex-row flex-wrap items-baseline gap-x-2 pb-3 pt-1 px-4">
      {price != null ? (
        <Text
          className="shrink font-bold text-[25px] text-ink"
          numberOfLines={1}
          accessibilityLabel={`Preço atual ${formatCurrency(price)}`}
        >
          {formatCurrency(price)}
        </Text>
      ) : (
        <View className="h-8 w-44 rounded-md bg-outline" />
      )}

      {(change != null || changePercentage != null) && (
        <Text className={`font-medium text-base ${isUp ? "text-up" : "text-down"}`}>
          {change != null && formatSignedDecimal(change)}
          {change != null && changePercentage != null && " "}
          {changePercentage != null && `(${formatPercent(changePercentage)})`}
        </Text>
      )}
    </View>
  );
};

export default CoinPriceSummary;
