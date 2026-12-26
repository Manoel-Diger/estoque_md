import { and, eq, gte, ilike, lte, isNull, sql } from "drizzle-orm";
import { db } from "../db/connection.js";
import { moves, NewMove, products } from "../db/schema/index.js";
import { AppError } from "../utils/apperror.js";
import { ListMovesInput } from "../validators/move.validator.js";

export const addMove = async (data: Pick<NewMove, 'productId' | 'userId' | 'type' | 'quantity' | 'reason'> & { unitPrice?: number }) => {
    return await db.transaction(async (tx) => {
        const productResults = await tx
            .select({
                quantity: products.quantity,
                unitPrice: products.unitPrice,
                salePrice: products.salePrice,
                name: products.name
            })
            .from(products)
            .where(and(eq(products.id, data.productId), isNull(products.deletedAt)))
            .for('update');

        if (productResults.length === 0) {
            throw new AppError('Produto não encontrado', 404);
        }

        const currentQty = parseFloat(productResults[0].quantity);
        const moveQty = parseFloat(data.quantity);

        if (data.type === 'out') {
            if (currentQty < moveQty) {
                throw new AppError(`Estoque insuficiente. Disponível: ${currentQty}, solicitado: ${moveQty}`, 400);
            }
        }

        const product = productResults[0];
        const cost = product.unitPrice; // custo médio atual, em centavos
        // Entrada: preço de compra informado. Saída: preço de venda do cadastro, salvo se informado outro.
        // Só compra e venda têm preço próprio; consumo, perda e ajuste valem o custo médio
        const unitPrice = data.reason === 'purchase' ? data.unitPrice!
            : data.reason === 'sale' ? data.unitPrice ?? product.salePrice : cost;
        if (data.reason === 'sale' && unitPrice <= 0) throw new AppError('Informe o preço de venda', 400);
        const newQty = Number((data.type === 'in' ? currentQty + moveQty : currentQty - moveQty).toFixed(3));
        // Custo médio ponderado: só a entrada altera
        const newCost = data.type === 'out' ? cost
            : currentQty <= 0 ? unitPrice
            : Math.round((currentQty * cost + moveQty * unitPrice) / (currentQty + moveQty));

        const [move] = await tx
            .insert(moves)
            .values({
                ...data, unitPrice,
                total: Math.round(moveQty * unitPrice),
                unitCost: data.reason === 'purchase' ? unitPrice : cost,
                balanceAfter: newQty.toString(),
                productName: product.name
            })
            .returning();

        await tx
            .update(products)
            .set({ quantity: newQty.toString(), unitPrice: newCost, updatedAt: new Date() })
            .where(eq(products.id, data.productId));

        return move;
    });
}

export const listMoves = async (filters: ListMovesInput) => {
    const conditions = [];

    if (filters.productId) {
        conditions.push(eq(moves.productId, filters.productId));
    }

    if (filters.type) conditions.push(eq(moves.type, filters.type));
    if (filters.name) conditions.push(ilike(products.name, `%${filters.name}%`));
    if (filters.startDate) conditions.push(gte(moves.createdAt, new Date(filters.startDate + 'T00:00:00-03:00')));
    if (filters.endDate) conditions.push(lte(moves.createdAt, new Date(filters.endDate + 'T23:59:59.999-03:00')));

    const movesList = await db
        .select({
            id: moves.id,
            productId: moves.productId,
            productName: sql<string>`coalesce(${moves.productName}, ${products.name})`,
            total: moves.total,
            reason: moves.reason,
            unitCost: moves.unitCost,
            balanceAfter: moves.balanceAfter,
            userId: moves.userId,
            type: moves.type,
            quantity: moves.quantity,
            unitPrice: moves.unitPrice,
            createdAt: moves.createdAt
        })
        .from(moves)
        .leftJoin(products, eq(moves.productId, products.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(sql`${moves.createdAt} DESC`)
        .offset(filters.offset)
        .limit(filters.limit);

    return movesList;
}