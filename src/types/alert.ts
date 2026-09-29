/**
 * Alerta disparado para uma moeda. A direção (subiu/caiu) é derivada do sinal de
 * `changeValue`, e não guardada, para não existir estado que possa divergir.
 */
export type PriceAlert = {
  id: string;
  coinId: string;
  coinName: string;
  triggeredAt: string;
  changePercentage: number;
  changeValue: number;
};
