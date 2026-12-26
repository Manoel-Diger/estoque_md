export const reasons: Record<string, string> = { initial: "Saldo inicial", purchase: "Compra", sale: "Venda", consumption: "Consumo interno", loss: "Perda", adjustment: "Ajuste" }
export const reasonsByType: Record<string, string[]> = { in: ["purchase", "adjustment"], out: ["sale", "consumption", "loss", "adjustment"] }
