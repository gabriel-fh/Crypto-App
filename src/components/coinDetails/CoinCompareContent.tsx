import ChartRangeFilter from "@/components/coinDetails/ChartRangeFilter";
import CoinMarketStats, { type MarketStats } from "@/components/coinDetails/CoinMarketStats";
import CompareChart from "@/components/coinDetails/CompareChart";
import CompareSummary from "@/components/coinDetails/CompareSummary";
import { CURRENCY } from "@/constants/api";
import type { ChartRangeControl } from "@/hooks/useCompareCoin";
import type { Coin, CoinDetailsResponse } from "@/types/coin";

type CoinCompareContentProps = {
  id: string;
  coin: CoinDetailsResponse;
  compareCoin: Coin;
  compareDetails?: CoinDetailsResponse;
  compareStats?: MarketStats;
  chart: ChartRangeControl;
};

const CoinCompareContent = ({
  id,
  coin,
  compareCoin,
  compareDetails,
  compareStats,
  chart,
}: CoinCompareContentProps) => (
  <>
    <CompareSummary
      base={{
        name: coin.name,
        symbol: coin.symbol,
        image: coin.image.small,
        price: coin.market_data.current_price[CURRENCY],
      }}
      target={{
        name: compareCoin.name,
        symbol: compareCoin.symbol,
        image: compareCoin.image,
        price: compareDetails?.market_data.current_price[CURRENCY] ?? compareCoin.current_price,
      }}
    />

    <CompareChart
      baseId={id}
      targetId={compareCoin.id}
      baseName={coin.name}
      targetName={compareCoin.name}
      range={chart.range}
      rangeLabel={chart.rangeLabel}
    />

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
      compare={compareStats}
      names={[coin.name, compareCoin.name]}
    />
  </>
);

export default CoinCompareContent;
