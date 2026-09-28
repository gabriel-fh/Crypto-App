import { useEffect } from "react";
import { useIsFocused } from "expo-router";
import { useReportDataAgeAction } from "@/store/dataAge.store";
import { oldestTimestamp } from "@/utils/dataAge";

export const useReportDataAge = (timestamps: (number | undefined)[]) => {
  const isFocused = useIsFocused();
  const report = useReportDataAgeAction();
  const updatedAt = oldestTimestamp(timestamps);

  useEffect(() => {
    if (!isFocused) return;
    report(updatedAt);
  }, [isFocused, report, updatedAt]);
};
