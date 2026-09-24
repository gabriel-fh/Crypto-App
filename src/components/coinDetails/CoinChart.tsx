import ChartBaseline, { BASELINE_TICK_LENGTH } from "@/components/coinDetails/ChartBaseline";
import ChartExtremeLabels, {
  EXTREME_LABEL_FONT_SIZE,
  EXTREME_LABEL_SPACE,
} from "@/components/coinDetails/ChartExtremeLabels";
import { createXAxisLabelRenderer } from "@/components/coinDetails/chartXAxisLabelRenderer";
import { useCoinChart } from "@/hooks/useCoinChart";
import { colors } from "@/theme/colors";
import type { ChartDays } from "@/types/coin";
import { formatChartTick } from "@/utils/format";
import { Shadow, useFont } from "@shopify/react-native-skia";
import { ActivityIndicator, Text, View } from "react-native";
import { CartesianChart, Line } from "victory-native";

const CHART_HEIGHT = 460;
const TICK_FONT_SIZE = 10;
const CHART_FONT = require("@expo-google-fonts/montserrat/500Medium/Montserrat_500Medium.ttf");

type CoinChartProps = {
  id: string;
  days?: ChartDays;
};

const CoinChart = ({ id, days = 1 }: CoinChartProps) => {
  const { points: data, isLoading, isError, refetch } = useCoinChart(id, days);
  const labelFont = useFont(CHART_FONT, EXTREME_LABEL_FONT_SIZE);
  const tickFont = useFont(CHART_FONT, TICK_FONT_SIZE);
  const formatTick = (timestamp: number) => formatChartTick(timestamp, days);

  if (isLoading || !labelFont || !tickFont) {
    return (
      <View style={{ height: CHART_HEIGHT }} className="items-center justify-center">
        <ActivityIndicator color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (isError || data.length === 0) {
    return (
      <View style={{ height: CHART_HEIGHT }} className="items-center justify-center">
        <Text className="font-sans text-ink-muted" onPress={() => refetch()}>
          Erro ao carregar o gráfico. Toque para tentar de novo.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ height: CHART_HEIGHT }}>
      <CartesianChart
        data={data}
        xKey="timestamp"
        yKeys={["price"]}
        padding={{ bottom: 4 }}
        domainPadding={{ top: EXTREME_LABEL_SPACE, bottom: EXTREME_LABEL_SPACE }}
        xAxis={{
          font: tickFont,
          labelRenderer: createXAxisLabelRenderer(tickFont),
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
            <ChartExtremeLabels points={points.price} chartBounds={chartBounds} font={labelFont} />
          </>
        )}
      >
        {({ points }) => (
          <Line points={points.price} color={colors.primary.DEFAULT} strokeWidth={2} curveType="linear">
            <Shadow dx={0} dy={3} blur={4} color="rgba(0, 99, 245, 0.2)" />
          </Line>
        )}
      </CartesianChart>
    </View>
  );
};

export default CoinChart;
