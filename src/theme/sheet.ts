import { colors } from "./colors";
import type { BottomSheetModalProps } from "@gorhom/bottom-sheet";

export const sheetTheme: Pick<BottomSheetModalProps, "backgroundStyle" | "handleIndicatorStyle"> = {
  backgroundStyle: { backgroundColor: colors.surface },
  handleIndicatorStyle: { backgroundColor: colors.outline },
};
