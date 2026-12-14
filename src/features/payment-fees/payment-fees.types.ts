/** Quanto a maquininha, o banco ou o marketplace cobra em cada forma de pagamento. */
export interface PaymentFee {
  /** Código da forma ("pix", "credit_card"...). */
  method: string;
  /** Percentual sobre o valor (ex.: 3,49). */
  percent: number;
  /** Valor fixo por venda, em R$ (ex.: 0,99). */
  fixed: number;
}
