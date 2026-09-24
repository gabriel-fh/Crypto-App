import { useCoinChart } from "@/hooks/useCoinChart";
import { colors } from "@/theme/colors";
import type { ChartPoint, MarketChartResponse } from "@/types/coin";
import { formatCurrency } from "@/utils/format";
import { Line as SkiaLine, Shadow, Text as SkiaText, useFont, vec, type SkFont } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { CartesianChart, Line, type ChartBounds, type PointsArray } from "victory-native";

const CHART_HEIGHT = 460;
const LABEL_FONT_SIZE = 12;
const X_LABEL_FONT_SIZE = 10;
const LABEL_GAP = 8;
const LABEL_EDGE_INSET = 4;

type CoinChartProps = {
  id: string;
  days?: number;
};

type ExtremeLabelsProps = {
  points: PointsArray;
  chartBounds: ChartBounds;
  font: SkFont;
};

const pad = (value: number) => String(value).padStart(2, "0");

const formatTick = (timestamp: number, days: number) => {
  const date = new Date(timestamp);
  return days <= 1
    ? `${pad(date.getHours())}:${pad(date.getMinutes())}`
    : `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
};    

const toChartPoints = (chart?: MarketChartResponse): ChartPoint[] =>
  chart?.prices.map(([timestamp, price]) => ({ timestamp, price })) ?? [];  

const ExtremeLabels = ({ points, chartBounds, font }: ExtremeLabelsProps) => {
  let max = points[0];
  let min = points[0];
  for (const point of points) {
    if (point.yValue == null) continue;
    if (max.yValue == null || point.yValue > max.yValue) max = point;
    if (min.yValue == null || point.yValue < min.yValue) min = point;
  }  

  const renderLabel = (point: (typeof points)[number], position: "above" | "below") => {
    if (point.y == null || point.yValue == null) return null;

    const text = formatCurrency(point.yValue);
    const width = font.getGlyphWidths(font.getGlyphIDs(text)).reduce((sum, glyphWidth) => sum + glyphWidth, 0);
    const minX = chartBounds.left + LABEL_EDGE_INSET;
    const maxX = chartBounds.right - width - LABEL_EDGE_INSET;
    const x = Math.min(Math.max(point.x - width / 2, minX), maxX);
    const y = position === "above" ? point.y - LABEL_GAP : point.y + LABEL_GAP + LABEL_FONT_SIZE;

    return <SkiaText x={x} y={y} text={text} font={font} color={colors.ink.muted} />;
  };  

  return (
    <>
      {renderLabel(max, "above")}
      {renderLabel(min, "below")}
    </>    
  );
};  

const CoinChart = ({ id, days = 1 }: CoinChartProps) => {
  const { chart, isLoading, isError, refetch } = useCoinChart(id, days);
  const labelFont = useFont(require("@expo-google-fonts/montserrat/500Medium/Montserrat_500Medium.ttf"), LABEL_FONT_SIZE);
  const tickFont = useFont(require("@expo-google-fonts/montserrat/500Medium/Montserrat_500Medium.ttf"), X_LABEL_FONT_SIZE);

  const data = useMemo(() => toChartPoints(chart), [chart]);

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
        domainPadding={{ top: LABEL_FONT_SIZE + LABEL_GAP * 2, bottom: LABEL_FONT_SIZE + LABEL_GAP * 2 }}
        xAxis={{
          font: tickFont,
          tickCount: 5,
          lineWidth: 0,
          labelColor: colors.ink.soft,
          labelOffset: 8,
          formatXLabel: (timestamp) => formatTick(timestamp, days),
        }}  
        yAxis={[{ lineWidth: 0 }]}
        renderOutside={({ chartBounds, points }) => (
          <>
            <SkiaLine
              p1={vec(chartBounds.left, chartBounds.bottom)}
              p2={vec(chartBounds.right, chartBounds.bottom)}
              color={colors.outline}
              strokeWidth={1}  
            />
            <ExtremeLabels points={points.price} chartBounds={chartBounds} font={labelFont} />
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