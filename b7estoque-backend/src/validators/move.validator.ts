import z from "zod";

const moveTypeEnum = z.enum(['in', 'out']);
export const createMoveSchema = z.object({
    productId: z.uuid('Formato de ID de produto inválido'),
    type: moveTypeEnum,
    quantity: z.coerce.number().positive('Quantidade deve ser positiva').transform(String),
    unitPrice: z.number().int().min(0, 'Preço inválido').optional()
}).refine(d => d.type === 'out' || d.unitPrice !== undefined, { message: 'Informe o preço de compra', path: ['unitPrice'] });

export const listMovesSchema = z.object({
    productId: z.uuid('Formato de ID de produto inválido').optional(),
    type: moveTypeEnum.optional(),
    name: z.string().optional(),
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    offset: z.coerce.number().int().min(0).optional().default(0),
    limit: z.coerce.number().int().min(1).optional().default(10)
});
export type ListMovesInput = z.infer<typeof listMovesSchema>;