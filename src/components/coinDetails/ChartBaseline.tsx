import { colors } from "@/theme/colors";
import { Line, vec } from "@shopify/react-native-skia";
import type { ChartBounds } from "victory-native";

const ChartBaseline = ({ chartBounds }: { chartBounds: ChartBounds }) => (
  <Line
    p1={vec(chartBounds.left, chartBounds.bottom)}
    p2={vec(chartBounds.right, chartBounds.bottom)}
    color={colors.outline}
    strokeWidth={1}
  />
);

export default ChartBaseline;
