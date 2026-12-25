const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d))
export const iso = (d: Date) => d.toISOString().slice(0, 10)

export function range(period = "30", compare = "") {
    const t = new Date(iso(new Date(Date.now() - 3 * 36e5)))
    const y = t.getUTCFullYear(), m = t.getUTCMonth(), d = t.getUTCDate()
    const days = period === "7" ? 7 : 30
    let s = utc(y, m, d - days + 1), e = t
    let previous = [utc(y, m, d - 2 * days + 1), utc(y, m, d - days)]
    if (period === "month") {
        s = utc(y, m, 1)
        previous = [utc(y, m - 1, 1), utc(y, m - 1, Math.min(d, utc(y, m, 0).getUTCDate()))]
    }
    if (period === "lastMonth") {
        s = utc(y, m - 1, 1); e = utc(y, m, 0)
        previous = [utc(y, m - 2, 1), utc(y, m - 1, 0)]
    }
    return { s, e, previous: compare ? previous : null }
}
