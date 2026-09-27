import type { RefreshControlProps } from "react-native";
import { colors } from "./colors";

export const refreshControlTheme: Pick<RefreshControlProps, "colors" | "tintColor"> = {
  colors: [colors.primary.DEFAULT],
  tintColor: colors.primary.DEFAULT,
};
