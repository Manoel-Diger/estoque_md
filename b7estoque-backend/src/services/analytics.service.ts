import { and, eq, gte, isNull, lte } from "drizzle-orm";
import { db } from "../db/connection.js";
import { categories, moves, products } from "../db/schema/index.js";

// Datas do filtro são do fuso de Belém/Brasília (UTC-3)
const day = (d: Date) => new Date(d.getTime() - 3 * 36e5).toISOString().slice(0, 10);
const between = (s: string, e: string) => db.select().from(moves).where(and(
    gte(moves.createdAt, new Date(s + "T00:00:00-03:00")),
    lte(moves.createdAt, new Date(e + "T23:59:59.999-03:00"))));
const total = (list: (typeof moves.$inferSelect)[]) => {
    const r = { in: 0, out: 0, inCount: 0, outCount: 0 };
    for (const m of list) { r[m.type] += Number(m.quantity) * (m.unitCost ?? m.unitPrice); r[`${m.type}Count`]++; }
    return r;
};

export const getAnalytics = async (start: string, end: string, cStart?: string, cEnd?: string) => {
    const list = await between(start, end);
    const days = Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1;
    const byMonth = days > 62;
    const series = new Map<string, { label: string; in: number; out: number }>();
    for (let t = Date.parse(start); t <= Date.parse(end); t += 864e5) {
        const label = new Date(t).toISOString().slice(0, byMonth ? 7 : 10);
        series.set(label, { label, in: 0, out: 0 });
    }
    const outQty = new Map<string, number>();
    for (const m of list) {
        const p = series.get(day(m.createdAt).slice(0, byMonth ? 7 : 10));
        if (p) p[m.type] += Number(m.quantity) * (m.unitCost ?? m.unitPrice);
        if (m.type === "out") outQty.set(m.productId, (outQty.get(m.productId) ?? 0) + Number(m.quantity));
    }
    // Situação do estoque: sempre pelos últimos 30 dias, sem depender do período escolhido
    const today = day(new Date());
    const recent = await between(new Date(Date.parse(today) - 29 * 864e5).toISOString().slice(0, 10), today);
    const recentQty = new Map<string, number>();
    const outDays = new Map<string, Set<string>>();
    for (const m of recent) if (m.type === "out") {
        recentQty.set(m.productId, (recentQty.get(m.productId) ?? 0) + Number(m.quantity));
        outDays.set(m.productId, (outDays.get(m.productId) ?? new Set()).add(day(m.createdAt)));
    }
    const rows = await db.select({ p: products, category: categories.name }).from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id)).where(isNull(products.deletedAt));
    const items = rows.map(({ p, category }) => {
        const qty = Number(p.quantity), min = Number(p.minimumQuantity), max = Number(p.maximumQuantity);
        const out = outQty.get(p.id) ?? 0;
        const age = Math.floor((Date.parse(today) - Date.parse(day(p.createdAt))) / 864e5) + 1;
        // Cobertura só com histórico mínimo: 14 dias de período e de cadastro, e saídas em 3 dias diferentes
        const reliable = age >= 14 && (outDays.get(p.id)?.size ?? 0) >= 3;
        const coverage = reliable ? Math.round(qty / (recentQty.get(p.id)! / Math.min(30, age))) : null;
        const idle = qty > 0 && !recentQty.has(p.id) && age >= 30; // produto recém-criado não conta como parado
        const excess = max > 0 && qty > max;
        const [status, level] = qty <= 0 ? ["Sem estoque", "red"]
            : coverage !== null && coverage < 7 ? ["Ruptura iminente", "red"]
            : min > 0 && qty <= min * 1.1 ? ["Estoque baixo", "yellow"]
            : coverage !== null && coverage < 15 ? ["Cobertura reduzida", "yellow"]
            : excess ? ["Excesso", "yellow"]
            : idle ? ["Parado", min > 0 ? "green" : "none"]
            : min > 0 || coverage !== null ? ["Normal", "green"] : ["Sem mínimo cadastrado", "none"];
        return { id: p.id, name: p.name, category: category ?? "Sem categoria", unit: p.unitType, qty, min, max,
            value: qty * p.unitPrice, outValue: out * p.unitPrice, coverage, status, idle, excess, level };
    });
    return {
        current: total(list),
        previous: cStart && cEnd ? total(await between(cStart, cEnd)) : null,
        series: [...series.values()], items, byMonth,
    };
};
