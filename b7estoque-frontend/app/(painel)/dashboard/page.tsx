import { iso, range } from "@/lib/period"
import { PageTitle } from "@/components/page-title"
import { PeriodFilter } from "@/components/dashboard/period-filter"
import { FlowChart } from "@/components/dashboard/flow-chart"
import { getServerApi } from "@/lib/server-api"
import { formatCurrency as money } from "@/lib/utils"

type Level = "red" | "yellow" | "green" | "none"
const levels: Record<Level, { label: string; help: string; dot: string; row: string; order: number }> = {
    red: { label: "Crítico", help: "zerado ou cobertura abaixo de 7 dias: agir agora", dot: "bg-red-500", row: "border-l-red-500 bg-red-500/5", order: 0 },
    yellow: { label: "Atenção", help: "no mínimo, cobertura abaixo de 15 dias ou acima do máximo: acompanhar", dot: "bg-amber-500", row: "border-l-amber-500 bg-amber-500/5", order: 1 },
    none: { label: "Sem parâmetro", help: "falta mínimo cadastrado e histórico", dot: "bg-gray-400", row: "border-l-gray-400", order: 2 },
    green: { label: "Normal", help: "saldo dentro dos parâmetros", dot: "bg-emerald-500", row: "border-l-emerald-500", order: 3 },
}
type Totals = { in: number; out: number; inCount: number; outCount: number }
type Item = { id: string; name: string; category: string; unit: string; qty: number; value: number; outValue: number; coverage: number | null; status: string; idle: boolean; excess: boolean; level: Level }
type Data = { current: Totals; previous: Totals | null; series: { label: string; in: number; out: number }[]; items: Item[]; byMonth: boolean }

export default async function DashboardPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
    const params = await props.searchParams
    const period = ["7", "30", "month", "lastMonth"].includes(params.period ?? "") ? params.period! : "30"
    const compare = params.compare ? "previous" : ""
    const { s, e, previous } = range(period, compare)
    let data: Data | null = null
    try {
        const api = await getServerApi()
        const res = await api.get("/api/dashboard/analytics", { params: {
            startDate: iso(s), endDate: iso(e),
            ...(previous && { compareStart: iso(previous[0]), compareEnd: iso(previous[1]) }),
        } })
        data = res.data.data
    } catch { }
    const head = <><PageTitle title="Painel gerencial" /><PeriodFilter period={period} compare={compare} /></>
    if (!data) return <div className="space-y-4">{head}<p role="alert">Não foi possível carregar os indicadores. Confira se o servidor está ativo.</p></div>

    const { current: c, previous: p, items } = data
    const sum = (list: Item[], k: "value" | "outValue") => list.reduce((a, i) => a + i[k], 0)
    const stock = sum(items, "value"), idle = sum(items.filter(i => i.idle), "value")
    const critical = items.filter(i => i.level === "red").length
    const low = items.filter(i => i.status === "Estoque baixo" || i.status === "Cobertura reduzida").length
    const pct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")}%`
    const delta = (now: number, before?: number) => before === undefined ? "" : ` · antes ${money(before)}, diferença ${now >= before ? "+" : ""}${money(now - before)} (${before ? pct((now / before - 1) * 100) : "sem base"})`
    const cards = [
        ["Valor em estoque", money(stock), "Posição atual"],
        ["Entradas", money(c.in), `${c.inCount} lançamentos${delta(c.in, p?.in)}`],
        ["Consumo (saídas)", money(c.out), `${c.outCount} lançamentos${delta(c.out, p?.out)}`],
        ["Giro no período (estimado)", stock ? `${(sum(items, "outValue") / stock).toFixed(2).replace(".", ",")}x` : "—", "Saídas a custo atual ÷ estoque atual"],
        ["Capital parado", money(idle), stock ? `${Math.round(idle / stock * 100)}% do estoque, sem saída há 30 dias` : "Sem estoque"],
        ["Risco de ruptura", String(critical + low), `${critical} crítico(s) · ${low} em atenção`],
        ["Excesso", String(items.filter(i => i.excess).length), "Acima do máximo cadastrado"],
        ["Materiais parados", String(items.filter(i => i.idle).length), "Com saldo e sem saída há 30 dias"],
    ]
    const cats = Object.entries(items.reduce<Record<string, number>>((a, i) => ({ ...a, [i.category]: (a[i.category] ?? 0) + i.value }), {})).sort((a, b) => b[1] - a[1])
    const attention = items.filter(i => i.status !== "Normal").sort((a, b) => levels[a.level].order - levels[b.level].order || b.value - a.value)
    const box = "rounded-xl border bg-card p-4"

    return (
        <div className="space-y-4">
            {head}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p className="text-sm text-muted-foreground">De {iso(s).split("-").reverse().join("/")} a {iso(e).split("-").reverse().join("/")}. Situação do estoque: hoje, com cobertura e itens parados pelos últimos 30 dias.{previous && ` Comparado com ${iso(previous[0]).split("-").reverse().join("/")} a ${iso(previous[1]).split("-").reverse().join("/")}.`}</p>
            <a className="text-sm font-medium text-primary underline" href={`/export?type=dashboard&${new URLSearchParams({ period })}`}>Exportar relatório (CSV)</a>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
                {cards.map(([t, v, h]) => <div key={t} className={`${t === "Risco de ruptura" && critical ? "!border-t-red-500" : (t === "Risco de ruptura" && low) || (t === "Excesso" && v !== "0") ? "!border-t-amber-500" : ""} rounded-xl border border-t-4 border-t-primary bg-card min-w-0 px-3 py-2 sm:px-4 sm:py-2.5`}><h3 className="text-sm">{t}</h3><p className="mt-0.5 text-lg sm:text-xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{h}</p></div>)}
            </div>
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
                <section className={`${box} min-w-0 xl:col-span-2`}><h2 className="mb-3 font-semibold">Entradas e saídas por {data.byMonth ? "mês" : "dia"}</h2><FlowChart data={data.series} /></section>
                <section className={box}><h2 className="mb-3 font-semibold">Valor atual por categoria</h2><div className="max-h-60 overflow-auto">
                    {cats.map(([n, v]) => <div key={n} className="mb-3 text-sm"><div className="flex justify-between gap-2"><span>{n}</span><span>{money(v)}</span></div><div className="h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${stock ? v / stock * 100 : 0}%` }} /></div></div>)}</div>
                </section>
            </div>
            <section className={`${box} min-w-0`}>
                <h2 className="mb-3 font-semibold">Itens que pedem atenção ({attention.length})</h2>
                <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">{Object.entries(levels).map(([k, l]) => <li key={k} className="flex items-center gap-1.5"><span className={`size-2.5 shrink-0 rounded-full ${l.dot}`} /><b>{l.label}</b><span className="text-muted-foreground">{l.help} ({items.filter(i => i.level === k).length})</span></li>)}</ul>
                <div className="max-h-96 overflow-auto">
                    <table className="w-full lg:min-w-150 text-left text-sm">
                        <thead><tr className="border-b">{["Produto", "Categoria", "Situação", "Saldo", "Cobertura", "Valor"].map(h => <th key={h} className={h === "Categoria" ? "hidden p-2 lg:table-cell" : "p-2"}>{h}</th>)}</tr></thead>
                        <tbody>{attention.map(i => <tr key={i.id} className={`border-b border-l-4 last:border-b-0 ${levels[i.level].row}`}><td className="p-2 font-medium">{i.name}<span className="block text-xs font-normal text-muted-foreground lg:hidden">{i.category}</span></td><td className="hidden p-2 lg:table-cell">{i.category}</td><td className="p-2"><span className="inline-flex items-center gap-1.5"><span className={`size-2.5 shrink-0 rounded-full ${levels[i.level].dot}`} />{i.status}</span></td><td className="p-2">{i.qty} {i.unit}</td><td className="p-2">{i.coverage === null ? "Sem histórico" : `${i.coverage} dias`}</td><td className="p-2">{money(i.value)}</td></tr>)}</tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}
