"use client"
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatCurrency } from "@/lib/utils"

export function FlowChart({ data }: { data: { label: string; in: number; out: number }[] }) {
    const label = (v: unknown) => String(v).split("-").reverse().slice(0, 2).join("/")
    return (
        <ResponsiveContainer width="100%" height={200} minWidth={0}>
            <BarChart data={data}>
                <XAxis dataKey="label" fontSize={12} tickFormatter={label} />
                <YAxis fontSize={12} width={80} tickFormatter={v => formatCurrency(v).replace(/,\d\d$/, "")} />
                <Tooltip formatter={v => formatCurrency(Number(v))} labelFormatter={label} contentStyle={{ background: "var(--card)" }} />
                <Legend />
                <Bar dataKey="in" name="Entradas" fill="#2a9d8f" radius={[3, 3, 0, 0]} />
                <Bar dataKey="out" name="Saídas" fill="#e08a1e" radius={[3, 3, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    )
}
