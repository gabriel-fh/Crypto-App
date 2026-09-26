import CoinChart from "@/components/coinDetails/CoinChart";
import CoinDetailsHeader from "@/components/coinDetails/CoinDetailsHeader";
import CoinMarketStats from "@/components/coinDetails/CoinMarketStats";
import ChartRangeFilter from "@/components/coinDetails/ChartRangeFilter";
import CoinPriceSummary from "@/components/coinDetails/CoinPriceSummary";
import { useCoinById } from "@/hooks/useCoinById";
import { usePeriodPriceChange } from "@/hooks/usePeriodPriceChange";
import { CURRENCY } from "@/constants/api";
import { CHART_RANGE_DAYS } from "@/constants/chart";
import type { ChartRange } from "@/types/coin";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CoinDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coin, isLoading, isError, refetch } = useCoinById(id);
  const [isFavorite, setIsFavorite] = useState(false);
  const [chartRange, setChartRange] = useState<ChartRange>("24h");
  const { change, changePercentage, isLoading: isChangeLoading } = usePeriodPriceChange(id, chartRange, coin);

  return (
    <SafeAreaView edges={["top"]} className="flex-1">
      <CoinDetailsHeader
        name={coin?.name}
        symbol={coin?.symbol}
        image={coin?.image.small}
        isFavorite={isFavorite}
        onToggleFavorite={() => setIsFavorite((current) => !current)}
      />

      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <CoinPriceSummary
          price={coin?.market_data.current_price[CURRENCY]}
          change={change}
          changePercentage={changePercentage}
          isChangeLoading={isChangeLoading}
        />

        <CoinChart id={id} days={CHART_RANGE_DAYS[chartRange]} />
        <ChartRangeFilter value={chartRange} onChange={setChartRange} />
        {isLoading ? (
          <ActivityIndicator style={{ marginVertical: 16 }} />
        ) : isError && !coin ? (
          <Text className="font-sans text-ink" onPress={() => refetch()}>
            Erro. Toque para tentar de novo.
          </Text>
        ) : coin ? (
          <CoinMarketStats
            marketCap={coin.market_data.market_cap[CURRENCY]}
            volume={coin.market_data.total_volume[CURRENCY]}
            circulatingSupply={coin.market_data.circulating_supply}
            rank={coin.market_cap_rank}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
