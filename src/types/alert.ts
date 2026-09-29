/** Lado que dispara o alerta: quando o preço sobe ou quando desce. */
export type AlertDirection = "up" | "down";

/**
 * Alerta criado pelo usuário: avisa quando a moeda cruzar `targetPrice` na direção escolhida.
 * `createdPrice` é o preço no momento da criação, guardado para medir a variação até o disparo.
 * Os campos de disparo só existem depois que o alvo é cruzado.
 */
export type PriceAlert = {
  id: string;
  coinId: string;
  coinName: string;
  coinSymbol: string;
  createdAt: string;
  createdPrice: number;
  direction: AlertDirection;
  targetPrice: number;
  triggeredAt?: string;
  triggeredPrice?: number;
};
