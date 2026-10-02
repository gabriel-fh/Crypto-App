import AlertsSection from "@/components/alerts/AlertsSection";
import ChartRangeFilter from "@/components/coinDetails/ChartRangeFilter";
import CoinChart from "@/components/coinDetails/CoinChart";
import CoinMarketStats from "@/components/coinDetails/CoinMarketStats";
import CoinPriceSummary from "@/components/coinDetails/CoinPriceSummary";
import { CURRENCY } from "@/constants/api";
import type { ChartRangeControl } from "@/hooks/useCompareCoin";
import type { PriceChange } from "@/hooks/usePeriodPriceChange";
import type { PriceAlert } from "@/types/alert";
import type { CoinDetailsResponse } from "@/types/coin";

type CoinDetailsContentProps = {
  id: string;
  coin: CoinDetailsResponse;
  chart: ChartRangeControl;
  priceChange: PriceChange;
  alerts: PriceAlert[];
  onDeleteAlert: (id: string) => void;
  onCreateAlert: () => void;
};

const CoinDetailsContent = ({
  id,
  coin,
  chart,
  priceChange,
  alerts,
  onDeleteAlert,
  onCreateAlert,
}: CoinDetailsContentProps) => (
  <>
    <CoinPriceSummary
      price={coin.market_data.current_price[CURRENCY]}
      change={priceChange.change}
      changePercentage={priceChange.changePercentage}
      isChangeLoading={priceChange.isLoading}
    />

    <CoinChart id={id} range={chart.range} rangeLabel={chart.rangeLabel} />

    <ChartRangeFilter
      value={chart.range}
      onChange={chart.onChangeRange}
      ranges={chart.ranges}
      unavailable={chart.unavailable}
    />

    <CoinMarketStats
      marketCap={coin.market_data.market_cap[CURRENCY]}
      volume={coin.market_data.total_volume[CURRENCY]}
      circulatingSupply={coin.market_data.circulating_supply}
      rank={coin.market_cap_rank}
    />

    <AlertsSection
      alerts={alerts}
      onDelete={onDeleteAlert}
      emptyTitle="Nenhum alerta para esta moeda"
      emptyDescription={`Crie um alerta para acompanhar as variações de ${coin.name}.`}
      onCreate={onCreateAlert}
    />
  </>
);

export default CoinDetailsContent;
