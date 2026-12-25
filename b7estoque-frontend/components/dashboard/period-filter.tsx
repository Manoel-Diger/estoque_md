"use client"
import { useRouter } from "next/navigation"

export function PeriodFilter({ period, compare }: { period: string; compare: string }) {
    const router = useRouter()
    const go = (p: string, c: string) => router.push(`?${new URLSearchParams({ period: p, compare: c })}`)
    const field = "h-9 w-full rounded-md border bg-background px-3 text-sm sm:w-auto"
    return (
        <div className="flex flex-col gap-2 sm:flex-row">
            <select aria-label="Período" className={field} value={period} onChange={e => go(e.target.value, compare)}>
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="month">Mês atual</option>
                <option value="lastMonth">Mês anterior</option>
            </select>
            <select aria-label="Comparação" className={field} value={compare} onChange={e => go(period, e.target.value)}>
                <option value="">Sem comparação</option>
                <option value="previous">Comparar com período anterior</option>
            </select>
        </div>
    )
}
