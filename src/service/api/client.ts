import { create, isCancel, type AxiosError } from "axios";
import { BASE_URL } from "@/constants/api";
import { ApiError, ApiErrorKind } from "./errors";

const API_KEY = process.env.EXPO_PUBLIC_CG_API_KEY;

if (__DEV__ && !API_KEY) {
  console.warn("[CoinGecko] EXPO_PUBLIC_CG_API_KEY não definida");
}

export const api = create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: API_KEY ? { "x-cg-demo-api-key": API_KEY } : {},
});

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 401 || status === 403) return "auth";
  if (status === 404) return "not-found";
  if (status === 429) return "rate-limit";
  return "unknown";
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (isCancel(error)) return Promise.reject(error);

    const status = error.response?.status;

    if (__DEV__) {
      console.warn(
        "[CoinGecko]",
        error.config?.url,
        status ?? error.code ?? "sem resposta",
        error.response?.data ?? error.message,
      );
    }

    if (error.code === "ECONNABORTED") {
      return Promise.reject(new ApiError("timeout", { original: error }));
    }

    if (!error.response) {
      return Promise.reject(new ApiError("network", { original: error }));
    }

    return Promise.reject(new ApiError(kindFromStatus(status!), { status, original: error }));
  },
);
