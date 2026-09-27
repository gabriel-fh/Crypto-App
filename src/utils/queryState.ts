import { isApiError } from "@/service/api/errors";

export type QueryState = "loading" | "offline-empty" | "error-empty" | "ok";

type QueryStateInput = {
  hasData: boolean;
  isPaused: boolean;
  isError: boolean;
  error?: unknown;
};

export const resolveQueryState = ({ hasData, isPaused, isError, error }: QueryStateInput): QueryState => {
  if (hasData) return "ok";
  if (isPaused) return "offline-empty";
  if (isError) return isApiError(error) && error.kind === "network" ? "offline-empty" : "error-empty";
  return "loading";
};
