import { and, eq, ilike, isNull, sql } from "drizzle-orm";
import { db } from "../db/connection.js";
import { categories, moves, NewProduct, products } from "../db/schema/index.js";
import { AppError } from "../utils/apperror.js";
import * as categoryService from './category.service.js';

const stockMove = (p: typeof products.$inferSelect, userId: string, type: 'in' | 'out', reason: string, qty: number, balance: number) => ({
    productId: p.id, userId, type, reason, quantity: String(qty), unitPrice: p.unitPrice, unitCost: p.unitPrice,
    total: Math.round(qty * p.unitPrice), balanceAfter: String(balance), productName: p.name
});

export const createProduct = async (data: NewProduct, userId: string) => {
    const category = await categoryService.getCategoryById(data.categoryId);
    if (!category) throw new AppError('Categoria não encontrada', 404);
    // Produto e saldo inicial são gravados juntos, para o histórico nunca ficar incompleto
    return db.transaction(async (tx) => {
        const [product] = await tx.insert(products).values(data).returning();
        const qty = Number(product.quantity);
        if (qty > 0) await tx.insert(moves).values(stockMove(product, userId, 'in', 'initial', qty, qty));
        return product;
    });
}

export const updateProduct = async (id: string, data: Partial<NewProduct>, userId: string) => {
    if (data.categoryId) {
        const category = await categoryService.getCategoryById(data.categoryId);
        if (!category) throw new AppError('Categoria não encontrada', 404);
    }

    const updateData = { ...data, updatedAt: new Date() };
    return db.transaction(async (tx) => {
        const [before] = await tx.select().from(products).where(eq(products.id, id)).for('update');
        if (!before) return null;
        const [product] = await tx.update(products).set(updateData).where(eq(products.id, id)).returning();
        // Quantidade alterada no cadastro vira ajuste no histórico
        const diff = Number((Number(product.quantity) - Number(before.quantity)).toFixed(3));
        if (diff !== 0) await tx.insert(moves).values(stockMove(product, userId, diff > 0 ? 'in' : 'out', 'adjustment', Math.abs(diff), Number(product.quantity)));
        return product;
    });
}

export const deleteProduct = async (id: string) => {
    const result = await db
        .update(products)
        .set({ deletedAt: new Date() })
        .where(eq(products.id, id))
        .returning();

    if (!result[0]) return null;
    return result[0];
}

export const listProducts = async (offset: number = 0, limit: number = 10, name?: string, categoryId?: string, low?: boolean) => {
    const whereCondition = and(
        isNull(products.deletedAt),
        name ? ilike(products.name, `%${name}%`) : undefined,
        categoryId ? eq(products.categoryId, categoryId) : undefined,
        low ? sql`(${products.quantity} <= 0 OR (${products.minimumQuantity} > 0 AND ${products.quantity} <= ${products.minimumQuantity} * 1.1))` : undefined);

    const productsList = await db
        .select({
            id: products.id,
            name: products.name,
            categoryId: products.categoryId,
            categoryName: categories.name,
            unitPrice: products.unitPrice,
            salePrice: products.salePrice,
            unitType: products.unitType,
            quantity: products.quantity,
            minimumQuantity: products.minimumQuantity,
            maximumQuantity: products.maximumQuantity,
            createdAt: products.createdAt,
            updatedAt: products.updatedAt
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(whereCondition)
        .orderBy(products.name, products.id)
        .offset(offset)
        .limit(limit);

    return productsList;
}

export const getProductByIdWithDetails = async (id: string) => {
    const result = await db
        .select({
            id: products.id,
            name: products.name,
            categoryId: products.categoryId,
            categoryName: categories.name,
            unitPrice: products.unitPrice,
            salePrice: products.salePrice,
            unitType: products.unitType,
            quantity: products.quantity,
            minimumQuantity: products.minimumQuantity,
            maximumQuantity: products.maximumQuantity,
            createdAt: products.createdAt,
            updatedAt: products.updatedAt
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(eq(products.id, id), isNull(products.deletedAt)))
        .limit(1);
    if (!result[0]) return null;
    return result[0];
}