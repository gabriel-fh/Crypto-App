import { memo, useMemo } from "react";
import Svg, { Path } from "react-native-svg";
import { scaleLinear } from "d3-scale";
import { line, curveMonotoneX } from "d3-shape";

type Props = { data: number[]; color: string; width?: number; height?: number };

function SparklineBase({ data, color, width = 64, height = 28 }: Props) {
  const path = useMemo(() => {
    if (data.length < 2) return null;

    const x = scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width]);
    const y = scaleLinear()
      .domain([Math.min(...data), Math.max(...data)])
      .range([height - 2, 2]);

    return line<number>()
      .x((_, i) => x(i))
      .y((d) => y(d))
      .curve(curveMonotoneX)(data);
  }, [data, width, height]);

  return (
    <Svg
      width={width}
      height={height}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {path && <Path d={path} stroke={color} strokeWidth={1.5} fill="none" />}
    </Svg>
  );
}

export const Sparkline = memo(SparklineBase);
