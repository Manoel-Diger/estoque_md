import { z } from 'zod';

export const moveSchema = z.object({
    productId: z.uuid("Produto inválido"),
    type: z.enum(['in', 'out'] as const),
    quantity: z.coerce.number().min(0.01, "Quantidade deve ser maior que 0"),
    reason: z.enum(["purchase", "sale", "consumption", "loss", "adjustment"], { error: "Selecione o motivo" }),
    unitPrice: z.coerce.number().min(0, "Preço inválido").optional(),
});
