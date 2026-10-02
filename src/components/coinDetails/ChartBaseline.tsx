import { Group, Line, vec, type SkFont } from "@shopify/react-native-skia";
import { getXAxisLabelLeft } from "@/components/coinDetails/chartXAxisLabelRenderer";
import { colors } from "@/theme/colors";
import { measureTextWidth } from "@/utils/skia";
import type { ChartBounds, Scale } from "victory-native";

export const BASELINE_TICK_LENGTH = 6;

type ChartBaselineProps = {
  chartBounds: ChartBounds;
  canvasWidth: number;
  xTicks: number[];
  xScale: Scale;
  labelFont: SkFont | null;
  formatLabel: (tick: number) => string;
};

const ChartBaseline = ({ chartBounds, canvasWidth, xTicks, xScale, labelFont, formatLabel }: ChartBaselineProps) => {
  const { bottom } = chartBounds;

  return (
    <Group color={colors.outline} strokeWidth={2}>
      <Line p1={vec(0, bottom)} p2={vec(canvasWidth, bottom)} />
      {labelFont == null
        ? null
        : xTicks.map((tick) => {
            const labelWidth = measureTextWidth(labelFont, formatLabel(tick));
            const x = getXAxisLabelLeft(xScale(tick), labelWidth, chartBounds) + labelWidth / 2;
            return <Line key={tick} p1={vec(x, bottom)} p2={vec(x, bottom + BASELINE_TICK_LENGTH)} />;
          })}
    </Group>
  );
};

export default ChartBaseline;
