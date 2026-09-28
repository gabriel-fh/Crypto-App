import { create } from "zustand";

type DataAgeState = {
  updatedAt?: number;
  report: (updatedAt?: number) => void;
};

const useDataAgeStore = create<DataAgeState>((set) => ({
  updatedAt: undefined,
  report: (updatedAt) => set({ updatedAt }),
}));

export const useDataAge = () => useDataAgeStore((state) => state.updatedAt);

export const useReportDataAgeAction = () => useDataAgeStore((state) => state.report);
