export type AlertDirection = "up" | "down";

export type PriceAlert = {
  id: string;
  coinId: string;
  coinName: string;
  coinSymbol: string;
  createdAt: string;
  direction: AlertDirection;
  targetPrice: number;
};
