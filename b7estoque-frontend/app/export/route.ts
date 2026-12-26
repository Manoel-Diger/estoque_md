import { reasons } from "@/lib/reason"
import { NextRequest } from "next/server"
import { getServerApi } from "@/lib/server-api"
import { iso, range } from "@/lib/period"

type Row = Record<string, any>
const num = (v: unknown) => String(v ?? "").replace(".", ",")
const money = (v: number) => (v / 100).toFixed(2).replace(".", ",")
const date = (v: string) => new Date(v).toLocaleString("pt-BR", { timeZone: "America/Belem" })
// Texto iniciado por = + - @ é neutralizado para não virar fórmula no Excel
const cell = (v: unknown) => { const s = String(v ?? ""); return `"${(/^[=+\-@]/.test(s) && !/^-?\d+(,\d+)?$/.test(s) ? "'" + s : s).replace(/"/g, '""')}"` }

export async function GET(req: NextRequest) {
    const q = Object.fromEntries(req.nextUrl.searchParams)
    const { type, ...filters } = q
    const api = await getServerApi()
    const all = async (url: string, params: Row) => (await api.get(url, { params })).data
    try {
        let head: string[], rows: unknown[][], res
        const clean = Object.fromEntries(Object.entries(filters).filter(([k, v]) => v && k !== "page"))
        if (type === "moves") {
            res = await all("/api/moves", { ...clean, limit: 100000 })
            head = ["Data", "Tipo", "Produto", "Quantidade", "Valor unitário", "Total", "Saldo após", "Motivo", "Custo unitário", "Faturamento", "Lucro bruto"]
            rows = res.data?.map((m: Row) => [date(m.createdAt), m.type === "in" ? "Entrada" : "Saída", m.productName, num(m.quantity), money(m.unitPrice), money(m.total ?? m.unitPrice * m.quantity), num(m.balanceAfter), reasons[m.reason] ?? "Não classificada", money(m.unitCost ?? m.unitPrice), m.reason === "sale" ? money(m.total) : "", m.reason === "sale" ? money(m.total - Math.round(m.quantity * m.unitCost)) : ""])
        } else if (type === "products") {
            res = await all("/api/products", { ...clean, limit: 100000 })
            head = ["Produto", "Categoria", "Unidade", "Saldo", "Mínimo", "Máximo", "Custo médio", "Preço de venda", "Valor em estoque"]
            rows = res.data?.map((p: Row) => [p.name, p.categoryName, p.unitType, num(p.quantity), num(p.minimumQuantity), num(p.maximumQuantity), money(p.unitPrice), money(p.salePrice), money(p.unitPrice * p.quantity)])
        } else if (type === "categories") {
            res = await all("/api/categories", { includeProductCount: true })
            head = ["Categoria", "Produtos"]
            rows = res.data?.map((c: Row) => [c.name, c.productCount])
        } else {
            const { s, e } = range(q.period)
            res = await all("/api/dashboard/analytics", { startDate: iso(s), endDate: iso(e) })
            head = ["Produto", "Categoria", "Situação", "Criticidade", "Saldo atual", "Valor atual", "Saídas no período (custo atual)", "Cobertura (dias)", "Início", "Fim"]
            rows = res.data?.items.map((i: Row) => [i.name, i.category, i.status, ({ red: "Crítico", yellow: "Atenção", green: "Normal", none: "Sem parâmetro" } as Row)[i.level], num(i.qty), money(i.value), money(i.outValue), i.coverage, iso(s), iso(e)])
        }
        if (res.error) return new Response(res.error, { status: 400 })
        const csv = "\uFEFF" + [head, ...rows!].map(r => r.map(cell).join(";")).join("\r\n")
        return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="mdestoque-${["moves", "products", "categories"].includes(type) ? type : "painel"}.csv"` } })
    } catch {
        return new Response("Não foi possível exportar. Entre novamente e tente outra vez.", { status: 401 })
    }
}
