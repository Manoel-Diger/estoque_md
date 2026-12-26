import z from "zod";

const unitTypeEnum = z.enum(['kg', 'g', 'l', 'ml', 'un']);
export const createProductSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório').max(255),
    categoryId: z.uuid('Formato de ID de categoria inválido'),
    unitPrice: z.number().int().min(0, 'Preço unitário deve ser positivo'),
    salePrice: z.number().int().min(0, 'Preço de venda inválido').default(0),
    unitType: unitTypeEnum,
    quantity: z.coerce.number().min(0, 'Quantidade de ser positiva').default(0).transform(String),
    minimumQuantity: z.coerce.number().min(0, 'Quantidade de ser positiva').default(0).transform(String),
    maximumQuantity: z.coerce.number().min(0, 'Quantidade de ser positiva').default(0).transform(String)
}).refine((data) => parseFloat(data.maximumQuantity) >= parseFloat(data.minimumQuantity), {
    message: 'Quantidade máxima deve ser maior ou igual a quantidade mínima',
    path: ['maximumQuantity']
});

export const updateProductSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório').max(255).optional(),
    categoryId: z.uuid('Formato de ID de categoria inválido').optional(),
    unitPrice: z.number().int().min(0, 'Preço unitário deve ser positivo').optional(),
    salePrice: z.number().int().min(0, 'Preço de venda inválido').optional(),
    unitType: unitTypeEnum.optional(),
    quantity: z.coerce.number().min(0, 'Quantidade de ser positiva').transform(String).optional(),
    minimumQuantity: z.coerce.number().min(0, 'Quantidade de ser positiva').transform(String).optional(),
    maximumQuantity: z.coerce.number().min(0, 'Quantidade de ser positiva').transform(String).optional()
});

export const listProductsSchema = z.object({
    name: z.string().optional(),
    categoryId: z.uuid().optional(),
    low: z.coerce.boolean().optional(),
    offset: z.coerce.number().int().min(0).optional().default(0),
    limit: z.coerce.number().int().min(1).optional().default(10)
});

export const productIdSchema = z.object({
    id: z.uuid('Formato de ID de produto inválido')
});