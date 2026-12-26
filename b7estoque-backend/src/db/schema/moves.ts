import { integer, numeric, pgEnum, text, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { products } from "./products.js";
import { users } from "./users.js";

export const moveTypeEnum = pgEnum('move_type', ['in', 'out']);

export const moves = pgTable('moves', {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id').notNull().references(() => products.id),
    userId: uuid('user_id').notNull().references(() => users.id),
    type: moveTypeEnum('type').notNull(),
    quantity: numeric('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(),
    reason: text('reason'), // purchase | sale | consumption | loss | adjustment
    total: integer('total'),
    unitCost: integer('unit_cost'),
    balanceAfter: numeric('balance_after'),
    productName: text('product_name'),
    createdAt: timestamp('created_at').notNull().defaultNow()
});

export type Move = typeof moves.$inferSelect;
export type NewMove = typeof moves.$inferInsert;