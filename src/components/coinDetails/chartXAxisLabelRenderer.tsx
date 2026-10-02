import { Text as SkiaText, type SkFont } from "@shopify/react-native-skia";
import { clamp } from "@/utils/math";
import { measureTextWidth } from "@/utils/skia";
import type { AxisLabelRenderer, ChartBounds } from "victory-native";

const LABEL_EDGE_INSET = 8;

export const getXAxisLabelLeft = (tickX: number, labelWidth: number, chartBounds: ChartBounds) => {
  const minX = chartBounds.left + LABEL_EDGE_INSET;
  const maxX = chartBounds.right - labelWidth - LABEL_EDGE_INSET;
  return clamp(tickX - labelWidth / 2, minX, maxX);
};

export const createXAxisLabelRenderer = (font: SkFont): AxisLabelRenderer<number> => ({
  measure: ({ text }) => ({
    width: measureTextWidth(font, text),
    height: font.getSize(),
    fontSize: font.getSize(),
  }),
  render: ({ text, x, y, width, fontSize, color, chartBounds }) => {
    const left = getXAxisLabelLeft(x + width / 2, width, chartBounds);

    return <SkiaText key={text} x={left} y={y + fontSize} text={text} font={font} color={color} />;
  },
});
