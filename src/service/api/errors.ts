export type ApiErrorKind = "network" | "timeout" | "auth" | "rate-limit" | "not-found" | "unknown";

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  network: "Sem conexão. Verifique sua internet e tente novamente.",
  timeout: "A consulta demorou demais. Tente novamente.",
  auth: "Não foi possível carregar os dados. Tente novamente mais tarde.",
  "rate-limit": "Muitas consultas seguidas. Aguarde alguns instantes.",
  "not-found": "Não encontramos o que você procurou.",
  unknown: "Não foi possível carregar os dados.",
};

type ApiErrorOptions = {
  status?: number;
  original?: unknown;
  message?: string;
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly original?: unknown;

  constructor(kind: ApiErrorKind, opts: ApiErrorOptions = {}) {
    super(opts.message ?? DEFAULT_MESSAGES[kind]);
    this.name = "ApiError";
    this.kind = kind;
    this.status = opts.status;
    this.original = opts.original;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessage(error: unknown): string {
  return isApiError(error) ? error.message : DEFAULT_MESSAGES.unknown;
}
