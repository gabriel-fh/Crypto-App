import { useCallback, useMemo } from "react";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { CartesianChart, Line } from "victory-native";
import ChartBaseline, { BASELINE_TICK_LENGTH } from "@/components/coinDetails/ChartBaseline";
import { createXAxisLabelRenderer } from "@/components/coinDetails/chartXAxisLabelRenderer";
import { QueryStateMessage } from "@/components/ui/StateMessage";
import { CHART_RANGE_DAYS } from "@/constants/chart";
import { useChartFonts } from "@/hooks/useChartFonts";
import { useCoinChart } from "@/hooks/useCoinChart";
import { colors } from "@/theme/colors";
import type { ChartRange } from "@/types/coin";
import { buildCompareSeries } from "@/utils/compareSeries";
import { formatChartTick, formatSignedPercent } from "@/utils/format";

const CHART_HEIGHT = 460;
const LINE_WIDTH = 1.5;
const PIXELS_PER_POINT = 2;

type CompareChartProps = {
  baseId: string;
  targetId: string;
  baseName: string;
  targetName: string;
  range: ChartRange;
  rangeLabel?: string;
};

const CompareChart = ({ baseId, targetId, baseName, targetName, range, rangeLabel }: CompareChartProps) => {
  const base = useCoinChart(baseId, range);
  const target = useCoinChart(targetId, range);
  const { width } = useWindowDimensions();
  const { tickFont, status: fontsStatus } = useChartFonts();

  const data = useMemo(
    () => buildCompareSeries(base.points, target.points, Math.round(width / PIXELS_PER_POINT)),
    [base.points, target.points, width],
  );

  const formatTick = (timestamp: number) => formatChartTick(timestamp, CHART_RANGE_DAYS[range]);

  const refetch = useCallback(() => {
    base.refetch();
    target.refetch();
  }, [base, target]);

  const chartLabel = useMemo(() => {
    const last = data.at(-1);
    if (!last) return "";
    const parts = [
      rangeLabel ? `Gráfico comparativo, ${rangeLabel.toLocaleLowerCase()}` : "Gráfico comparativo",
      `${baseName} ${formatSignedPercent(last.base)} no período`,
      `${targetName} ${formatSignedPercent(last.target)} no período`,
    ];
    return `${parts.join(", ")}.`;
  }, [data, rangeLabel, baseName, targetName]);

  const state = base.state !== "ok" ? base.state : target.state;

  if (state === "loading" || fontsStatus === "loading") {
    return (
      <View style={{ height: CHART_HEIGHT }} className="items-center justify-center">
        <ActivityIndicator
          color={colors.primary.DEFAULT}
          accessibilityLabel="Carregando o gráfico comparativo"
          accessibilityLiveRegion="polite"
        />
      </View>
    );
  }

  if (state !== "ok" || data.length === 0) {
    return (
      <View style={{ height: CHART_HEIGHT }}>
        <QueryStateMessage state={state === "ok" ? "error-empty" : state} onRetry={refetch} />
      </View>
    );
  }

  return (
    <View style={{ height: CHART_HEIGHT }} accessible accessibilityRole="image" accessibilityLabel={chartLabel}>
      <CartesianChart
        data={data}
        xKey="timestamp"
        yKeys={["base", "target"]}
        padding={{ bottom: 4 }}
        domainPadding={{ top: 16, bottom: 16 }}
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
        renderOutside={({ chartBounds, canvasSize, xTicks, xScale }) => (
          <ChartBaseline
            chartBounds={chartBounds}
            canvasWidth={canvasSize.width}
            xTicks={xTicks}
            xScale={xScale}
            labelFont={tickFont}
            formatLabel={formatTick}
          />
        )}
      >
        {({ points }) => (
          <>
            <Line points={points.base} color={colors.primary.DEFAULT} strokeWidth={LINE_WIDTH} curveType="linear" />
            <Line points={points.target} color={colors.up.accent} strokeWidth={LINE_WIDTH} curveType="linear" />
          </>
        )}
      </CartesianChart>
    </View>
  );
};

export default CompareChart;
