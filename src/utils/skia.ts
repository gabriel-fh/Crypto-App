import type { SkFont } from "@shopify/react-native-skia";

export const measureTextWidth = (font: SkFont, text: string) =>
  font.getGlyphWidths(font.getGlyphIDs(text)).reduce((sum, glyphWidth) => sum + glyphWidth, 0);
