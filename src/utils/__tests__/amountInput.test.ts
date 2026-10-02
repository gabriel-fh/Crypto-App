import { BACKSPACE_KEY, CLEAR_KEY, type KeypadKey } from "@/constants/keypad";
import { nextAmountInput, parseAmountInput } from "@/utils/amountInput";

const type = (keys: string) => [...keys].reduce<string>((raw, key) => nextAmountInput(raw, key as KeypadKey), "");

describe("nextAmountInput", () => {
  it("acumula os dígitos na ordem digitada", () => {
    expect(type("1")).toBe("1");
    expect(type("12345")).toBe("12345");
  });

  it("ignora zero à esquerda", () => {
    expect(type("0")).toBe("");
    expect(type("000")).toBe("");
    expect(type("05")).toBe("5");
    expect(type("0012")).toBe("12");
  });

  it("mantém zero no meio e no fim do valor", () => {
    expect(type("102")).toBe("102");
    expect(type("100")).toBe("100");
  });

  it("apaga o último dígito no backspace", () => {
    expect(nextAmountInput("123", BACKSPACE_KEY)).toBe("12");
    expect(nextAmountInput("1", BACKSPACE_KEY)).toBe("");
  });

  it("não quebra ao apagar com o visor vazio", () => {
    expect(nextAmountInput("", BACKSPACE_KEY)).toBe("");
  });

  it("zera tudo na tecla de limpar", () => {
    expect(nextAmountInput("123456", CLEAR_KEY)).toBe("");
    expect(nextAmountInput("", CLEAR_KEY)).toBe("");
  });

  it("para de aceitar dígitos no teto de 11", () => {
    const full = type("12345678901");
    expect(full).toHaveLength(11);
    expect(nextAmountInput(full, "9")).toBe(full);
  });

  it("volta a aceitar dígito depois de apagar no teto", () => {
    const full = type("12345678901");
    const trimmed = nextAmountInput(full, BACKSPACE_KEY);
    expect(nextAmountInput(trimmed, "9")).toBe("12345678909");
  });
});

describe("parseAmountInput", () => {
  it("trata o visor vazio como zero", () => {
    expect(parseAmountInput("")).toBe(0);
  });

  it("lê os dois últimos dígitos como centavos", () => {
    expect(parseAmountInput("1")).toBeCloseTo(0.01, 10);
    expect(parseAmountInput("99")).toBeCloseTo(0.99, 10);
    expect(parseAmountInput("100")).toBe(1);
    expect(parseAmountInput("123456")).toBeCloseTo(1234.56, 10);
  });

  it("chega ao teto de reais sem perder precisão", () => {
    expect(parseAmountInput("99999999999")).toBeCloseTo(999_999_999.99, 2);
  });
});
