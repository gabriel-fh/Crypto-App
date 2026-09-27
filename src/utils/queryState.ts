import { isApiError } from "@/service/api/errors";

export type QueryState = "loading" | "offline-empty" | "rate-limit-empty" | "error-empty" | "ok";

type QueryStateInput = {
  hasData: boolean;
  isPaused: boolean;
  isError: boolean;
  error?: unknown;
};

export const resolveQueryState = ({ hasData, isPaused, isError, error }: QueryStateInput): QueryState => {
  if (hasData) return "ok";
  if (isPaused) return "offline-empty";
  if (isError) {
    if (isApiError(error)) {
      if (error.kind === "network") return "offline-empty";
      if (error.kind === "rate-limit") return "rate-limit-empty";
    }
    return "error-empty";
  }
  return "loading";
};
