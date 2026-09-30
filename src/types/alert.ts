/** Lado que dispara o alerta: quando o preço sobe ou quando desce. */
export type AlertDirection = "up" | "down";

/**
 * Alerta criado pelo usuário: avisa quando a moeda variar `targetChange` (sempre positivo, em reais)
 * na direção escolhida, contado a partir de `createdPrice` — o preço no instante da criação.
 * Os campos de disparo só existem depois que a variação é alcançada.
 */
export type PriceAlert = {
  id: string;
  coinId: string;
  coinName: string;
  coinSymbol: string;
  coinImage?: string;
  createdAt: string;
  createdPrice: number;
  direction: AlertDirection;
  targetChange: number;
  triggeredAt?: string;
  triggeredPrice?: number;
};
