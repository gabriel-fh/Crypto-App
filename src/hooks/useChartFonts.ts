import { EXTREME_LABEL_FONT_SIZE } from "@/components/coinDetails/ChartExtremeLabels";
import { useFont } from "@shopify/react-native-skia";
import { useCallback, useEffect, useState } from "react";

export const TICK_FONT_SIZE = 10;

const CHART_FONT = require("@expo-google-fonts/montserrat/500Medium/Montserrat_500Medium.ttf");

/** Passado esse tempo o grafico e desenhado sem rotulos, em vez de seguir girando pra sempre. */
const FONT_TIMEOUT_MS = 4000;

export type ChartFontsStatus = "loading" | "ready" | "unavailable";

/**
 * O useFont do Skia resolve o .ttf por URI (`Image.resolveAssetSource`), que em desenvolvimento
 * aponta pro servidor do Metro, ou seja, e uma requisicao de rede. E o useLoading interno faz
 * loader().then(...) sem .catch, entao uma promise rejeitada nunca chama o onError (ele so
 * roda quando o arquivo chega e e invalido) e o estado fica `null` pra sempre.
 *
 * Por isso o timeout: e o unico jeito de detectar a falha de rede, ja que a lib não ajuda nisso.
 */
export const useChartFonts = () => {
  const [failed, setFailed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const onError = useCallback(() => setFailed(true), []);

  const labelFont = useFont(CHART_FONT, EXTREME_LABEL_FONT_SIZE, onError);
  const tickFont = useFont(CHART_FONT, TICK_FONT_SIZE, onError);

  const isReady = !!labelFont && !!tickFont;

  useEffect(() => {
    if (isReady) return;
    const timeout = setTimeout(() => setTimedOut(true), FONT_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [isReady]);

  const status: ChartFontsStatus = isReady ? "ready" : failed || timedOut ? "unavailable" : "loading";

  return { labelFont, tickFont, status };
};
