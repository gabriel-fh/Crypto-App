import { ApiError } from "@/service/api/errors";
import { resolveQueryState } from "@/utils/queryState";

const idle = { hasData: false, isPaused: false, isError: false };

describe("resolveQueryState", () => {
  it("fica em carregamento no estado inicial", () => {
    expect(resolveQueryState(idle)).toBe("loading");
  });

  it("entrega ok quando há dado, mesmo com a query pausada ou em erro", () => {
    expect(resolveQueryState({ ...idle, hasData: true })).toBe("ok");
    expect(resolveQueryState({ hasData: true, isPaused: true, isError: false })).toBe("ok");
    expect(resolveQueryState({ hasData: true, isPaused: false, isError: true, error: new ApiError("network") })).toBe(
      "ok",
    );
  });

  it("entrega offline quando a query está pausada sem cache", () => {
    expect(resolveQueryState({ ...idle, isPaused: true })).toBe("offline-empty");
  });

  it("entrega offline quando o erro é de rede", () => {
    expect(resolveQueryState({ ...idle, isError: true, error: new ApiError("network") })).toBe("offline-empty");
  });

  it("entrega rate limit quando a cota estourou", () => {
    expect(resolveQueryState({ ...idle, isError: true, error: new ApiError("rate-limit") })).toBe("rate-limit-empty");
  });

  it("entrega erro genérico para os demais ApiError", () => {
    expect(resolveQueryState({ ...idle, isError: true, error: new ApiError("timeout") })).toBe("error-empty");
    expect(resolveQueryState({ ...idle, isError: true, error: new ApiError("not-found") })).toBe("error-empty");
    expect(resolveQueryState({ ...idle, isError: true, error: new ApiError("auth") })).toBe("error-empty");
  });

  it("entrega erro genérico para erro que não é ApiError", () => {
    expect(resolveQueryState({ ...idle, isError: true, error: new Error("boom") })).toBe("error-empty");
    expect(resolveQueryState({ ...idle, isError: true })).toBe("error-empty");
  });
});
