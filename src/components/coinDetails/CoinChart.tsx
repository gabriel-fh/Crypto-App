import ChartBaseline, { BASELINE_TICK_LENGTH } from "@/components/coinDetails/ChartBaseline";
import ChartExtremeLabels, { EXTREME_LABEL_SPACE } from "@/components/coinDetails/ChartExtremeLabels";
import { createXAxisLabelRenderer } from "@/components/coinDetails/chartXAxisLabelRenderer";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { useChartFonts } from "@/hooks/useChartFonts";
import { useCoinChart } from "@/hooks/useCoinChart";
import { colors } from "@/theme/colors";
import { CHART_RANGE_DAYS } from "@/constants/chart";
import type { ChartRange } from "@/types/coin";
import { downsampleChartPoints } from "@/utils/downsample";
import { formatChartTick, formatCurrency } from "@/utils/format";
import { Shadow } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { CartesianChart, Line } from "victory-native";

const CHART_HEIGHT = 460;
const LINE_WIDTH = 1.5;
// Um ponto a cada 2 px evita que oscilações densas virem riscos verticais grudados.
const PIXELS_PER_POINT = 2;

type CoinChartProps = {
  id: string;
  range: ChartRange;
  rangeLabel?: string;
};

const CoinChart = ({ id, range, rangeLabel }: CoinChartProps) => {
  const { points, state, refetch } = useCoinChart(id, range);
  const { width } = useWindowDimensions();
  const data = useMemo(() => downsampleChartPoints(points, Math.round(width / PIXELS_PER_POINT)), [points, width]);
  const { labelFont, tickFont, status: fontsStatus } = useChartFonts();
  const formatTick = (timestamp: number) => formatChartTick(timestamp, CHART_RANGE_DAYS[range]);

  const chartLabel = useMemo(() => {
    if (data.length === 0) return "";
    const prices = data.map((point) => point.price);
    const parts = [
      rangeLabel ? `Gráfico de preço, ${rangeLabel.toLocaleLowerCase()}` : "Gráfico de preço",
      `abre em ${formatCurrency(prices[0])} e fecha em ${formatCurrency(prices[prices.length - 1])}`,
      `mínima de ${formatCurrency(Math.min(...prices))} e máxima de ${formatCurrency(Math.max(...prices))}`,
    ];
    return `${parts.join(", ")}.`;
  }, [data, rangeLabel]);

  if (state === "loading" || fontsStatus === "loading") {
    return (
      <View style={{ height: CHART_HEIGHT }} className="items-center justify-center">
        <ActivityIndicator
          color={colors.primary.DEFAULT}
          accessibilityLabel="Carregando o gráfico"
          accessibilityLiveRegion="polite"
        />
      </View>
    );
  }

  if (state !== "ok" || data.length === 0) {
    return (
      <View style={{ height: CHART_HEIGHT }}>
        <QueryStateMessage state={state === "ok" ? "error-empty" : state} onRetry={() => refetch()} />
      </View>
    );
  }

  return (
    <View style={{ height: CHART_HEIGHT }} accessible accessibilityRole="image" accessibilityLabel={chartLabel}>
      <CartesianChart
        data={data}
        xKey="timestamp"
        yKeys={["price"]}
        padding={{ bottom: 4 }}
        domainPadding={{ top: EXTREME_LABEL_SPACE, bottom: EXTREME_LABEL_SPACE }}
        xAxis={{
          font: tickFont,
          labelRenderer: tickFont ? createXAxisLabelRenderer(tickFont) : undefined,
          tickCount: 5,
          lineWidth: 0,
          labelColor: colors.ink.soft,
          labelOffset: BASELINE_TICK_LENGTH + 6,
          formatXLabel: formatTick,
        }}
        yAxis={[{ lineWidth: 0 }]}
        renderOutside={({ chartBounds, canvasSize, points, xTicks, xScale }) => (
          <>
            <ChartBaseline
              chartBounds={chartBounds}
              canvasWidth={canvasSize.width}
              xTicks={xTicks}
              xScale={xScale}
              labelFont={tickFont}
              formatLabel={formatTick}
            />
            {labelFont ? (
              <ChartExtremeLabels points={points.price} chartBounds={chartBounds} font={labelFont} />
            ) : null}
          </>
        )}
      >
        {({ points }) => (
          <Line points={points.price} color={colors.primary.DEFAULT} strokeWidth={LINE_WIDTH} curveType="linear">
            <Shadow dx={0} dy={3} blur={4} color="rgba(0, 99, 245, 0.2)" />
          </Line>
        )}
      </CartesianChart>
    </View>
  );
};

export default CoinChart;
