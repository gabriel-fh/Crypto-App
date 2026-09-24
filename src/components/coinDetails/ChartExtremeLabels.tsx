import { colors } from "@/theme/colors";
import { formatCurrency } from "@/utils/format";
import { Text as SkiaText, type SkFont } from "@shopify/react-native-skia";
import type { ChartBounds, PointsArray } from "victory-native";

export const EXTREME_LABEL_FONT_SIZE = 12;
const LABEL_GAP = 8;
const LABEL_EDGE_INSET = 4;

export const EXTREME_LABEL_SPACE = EXTREME_LABEL_FONT_SIZE + LABEL_GAP * 2;

type ChartPointPosition = PointsArray[number];

type ChartExtremeLabelsProps = {
  points: PointsArray;
  chartBounds: ChartBounds;
  font: SkFont;
};

type ExtremeLabelProps = {
  point: ChartPointPosition;
  position: "above" | "below";
  chartBounds: ChartBounds;
  font: SkFont;
};

const findExtremes = (points: PointsArray) => {
  let max = points[0];
  let min = points[0];
  for (const point of points) {
    if (point.yValue == null) continue;
    if (max.yValue == null || point.yValue > max.yValue) max = point;
    if (min.yValue == null || point.yValue < min.yValue) min = point;
  }
  return { max, min };
};

const measureText = (font: SkFont, text: string) =>
  font.getGlyphWidths(font.getGlyphIDs(text)).reduce((sum, glyphWidth) => sum + glyphWidth, 0);

const ExtremeLabel = ({ point, position, chartBounds, font }: ExtremeLabelProps) => {
  if (point.y == null || point.yValue == null) return null;

  const text = formatCurrency(point.yValue);
  const width = measureText(font, text);
  const minX = chartBounds.left + LABEL_EDGE_INSET;
  const maxX = chartBounds.right - width - LABEL_EDGE_INSET;
  const x = Math.min(Math.max(point.x - width / 2, minX), maxX);
  const y = position === "above" ? point.y - LABEL_GAP : point.y + LABEL_GAP + EXTREME_LABEL_FONT_SIZE;

  return <SkiaText x={x} y={y} text={text} font={font} color={colors.ink.muted} />;
};

const ChartExtremeLabels = ({ points, chartBounds, font }: ChartExtremeLabelsProps) => {
  if (points.length === 0) return null;

  const { max, min } = findExtremes(points);

  return (
    <>
      <ExtremeLabel point={max} position="above" chartBounds={chartBounds} font={font} />
      <ExtremeLabel point={min} position="below" chartBounds={chartBounds} font={font} />
    </>
  );
};

export default ChartExtremeLabels;
