import { PageTitle } from "@/components/page-title"
import { PeriodFilter } from "@/components/dashboard/period-filter"
import { FlowChart } from "@/components/dashboard/flow-chart"
import { getServerApi } from "@/lib/server-api"
import { formatCurrency as money } from "@/lib/utils"
import { iso, range } from "@/lib/period"

type Totals = { in: number; out: number; inCount: number; outCount: number; revenue: number; profit: number; sales: number; consumption: number; loss: number; adjustOut: number }
type Item = { id: string; name: string; category: string; unit: string; qty: number; min: number; value: number; status: string; idle: boolean; critical: boolean }
type Data = { current: Totals; previous: Totals | null; series: { label: string; in: number; out: number }[]; items: Item[]; byMonth: boolean }

const br = (d: Date) => iso(d).split("-").reverse().join("/")
const pct = (v: number) => `${v.toFixed(1).replace(".", ",")}%`
const box = "rounded-xl border bg-card p-4"

function ProductList({ id, title, items, empty }: { id: string; title: string; items: Item[]; empty: string }) {
    return (
        <section id={id} className={`${box} min-w-0 scroll-mt-4`}>
            <h2 className="mb-2 font-semibold">{title} ({items.length})</h2>
            {items.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : (
                <div className="max-h-80 overflow-auto">
                    <table className="w-full text-left text-sm">
                        <thead><tr className="border-b">{["Produto", "Atual", "Mínimo", "Situação"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
                        <tbody>{items.map(i => <tr key={i.id} className={`border-b border-l-4 last:border-b-0 ${i.critical ? "border-l-red-500 bg-red-500/5" : "border-l-amber-500"}`}>
                            <td className="p-2 font-medium">{i.name}<span className="block text-xs font-normal text-muted-foreground">{i.category}</span></td>
                            <td className="p-2">{i.qty} {i.unit}</td><td className="p-2">{i.min} {i.unit}</td><td className="p-2">{i.status}</td>
                        </tr>)}</tbody>
                    </table>
                </div>
            )}
        </section>
    )
}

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
    const head = <><PageTitle title="Painel gerencial" /><PeriodFilter key={period + compare} period={period} compare={compare} /></>
    if (!data) return <div className="space-y-4">{head}<p role="alert">Não foi possível carregar os indicadores. Confira se o servidor está ativo.</p></div>

    const { current: c, previous: p, items } = data
    const critical = items.filter(i => i.critical), idle = items.filter(i => i.idle)
    const delta = (now: number, before?: number) => before === undefined ? "" : ` · antes ${money(before)} (${before ? (now >= before ? "+" : "") + pct((now / before - 1) * 100) : "sem base"})`
    const cards: { title: string; value: string; hint: string; href?: string; alert?: string }[] = [
        { title: "Produtos cadastrados", value: String(items.length), hint: "Posição atual", href: "/products" },
        { title: "Valor do estoque", value: money(items.reduce((a, i) => a + i.value, 0)), hint: "Hoje, pelo custo médio" },
        { title: "Entradas no período", value: money(c.in), hint: `${c.inCount} compra(s)${delta(c.in, p?.in)}` },
        { title: "Saídas no período", value: money(c.out), hint: `A custo · ${c.outCount} saída(s): consumo ${money(c.consumption)}, perdas ${money(c.loss)}, ajustes ${money(c.adjustOut)}${delta(c.out, p?.out)}` },
        { title: "Faturamento de vendas", value: money(c.revenue), hint: `${c.sales} venda(s)${delta(c.revenue, p?.revenue)}` },
        { title: "Lucro bruto", value: money(c.profit), hint: `${c.revenue ? `Margem de ${pct(c.profit / c.revenue * 100)}` : "Sem vendas no período"}${delta(c.profit, p?.profit)}` },
        { title: "Estoque crítico", value: String(critical.length), hint: "Ver lista de produtos", href: "#criticos", alert: critical.length ? "!border-t-red-500" : "" },
        { title: "Sem movimentação", value: String(idle.length), hint: "Ver lista: sem venda ou consumo há 30 dias", href: "#parados", alert: idle.length ? "!border-t-amber-500" : "" },
    ]
    const stock = items.reduce((a, i) => a + i.value, 0)
    const cats = Object.entries(items.reduce<Record<string, number>>((a, i) => ({ ...a, [i.category]: (a[i.category] ?? 0) + i.value }), {})).sort((a, b) => b[1] - a[1])

    return (
        <div className="space-y-4">
            {head}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="text-sm text-muted-foreground">De {br(s)} a {br(e)}.{previous && ` Comparado com ${br(previous[0])} a ${br(previous[1])}.`} Estoque e listas mostram a posição de hoje.</p>
                <a className="text-sm font-medium text-primary underline" href={`/export?type=dashboard&period=${period}`}>Exportar relatório (CSV)</a>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
                {cards.map(card => {
                    const body = <><h3 className="text-sm">{card.title}</h3><p className="mt-0.5 text-lg font-bold sm:text-xl">{card.value}</p><p className={`text-xs text-muted-foreground ${card.href ? "underline" : ""}`}>{card.hint}</p></>
                    const style = `block min-w-0 rounded-xl border border-t-4 border-t-primary bg-card px-3 py-2 sm:px-4 sm:py-2.5 ${card.alert ?? ""}`
                    return card.href
                        ? <a key={card.title} href={card.href} className={`${style} hover:bg-muted`}>{body}</a>
                        : <div key={card.title} className={style}>{body}</div>
                })}
            </div>
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
                <section className={`${box} min-w-0 xl:col-span-2`}><h2 className="mb-3 font-semibold">Entradas e saídas por {data.byMonth ? "mês" : "dia"}</h2><FlowChart data={data.series} /></section>
                <section className={box}><h2 className="mb-3 font-semibold">Valor atual por categoria</h2><div className="max-h-60 overflow-auto">
                    {cats.length === 0 && <p className="text-sm text-muted-foreground">Nenhum produto cadastrado.</p>}
                    {cats.map(([n, v]) => <div key={n} className="mb-3 text-sm"><div className="flex justify-between gap-2"><span>{n}</span><span>{money(v)}</span></div><div className="h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${stock ? v / stock * 100 : 0}%` }} /></div></div>)}
                </div></section>
            </div>
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                <ProductList id="criticos" title="Estoque crítico" items={critical} empty="Nenhum produto em situação crítica." />
                <ProductList id="parados" title="Sem movimentação" items={idle} empty="Nenhum produto com saldo parado há 30 dias." />
            </div>
        </div>
    )
}
