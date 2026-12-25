import z from "zod";

export const dateRangeSchema = z.object({
    startDate: z.string().refine(val => !isNaN(Date.parse(val)), 'Data inválida').optional(),
    endDate: z.string().refine(val => !isNaN(Date.parse(val)), 'Data inválida').optional()
});
export type DateRangeInput = z.infer<typeof dateRangeSchema>;
const iso = z.iso.date('Data inválida');
export const analyticsSchema = z.object({ startDate: iso, endDate: iso, compareStart: iso.optional(), compareEnd: iso.optional() })
    .refine(q => q.startDate <= q.endDate && Date.parse(q.endDate) - Date.parse(q.startDate) < 1100 * 864e5, 'Período inválido (máximo de 3 anos)');
