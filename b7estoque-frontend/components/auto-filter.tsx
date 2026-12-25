"use client"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Loader2, X } from "lucide-react"
import { searchProductsAction } from "@/actions/product"

const field = "h-9 w-full rounded-md border bg-background px-3 pr-9 text-sm"

// Aplica os filtros sozinho, sem botão
export function AutoFilter({ children }: { children: React.ReactNode }) {
    const router = useRouter(), path = usePathname()
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const apply = (form: HTMLFormElement) => {
        const q = new URLSearchParams()
        new FormData(form).forEach((v, k) => { if (v) q.set(k, String(v)) })
        router.replace(`${path}?${q}`, { scroll: false })
    }
    const schedule = (form: HTMLFormElement) => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => apply(form), 350)
    }
    return (
        <form className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"
            onChange={e => { if ((e.target as HTMLInputElement).name) schedule(e.currentTarget) }}
            onSubmit={e => { e.preventDefault(); apply(e.currentTarget) }}>
            {children}
        </form>
    )
}

function Clear({ onClick }: { onClick: () => void }) {
    return <button type="button" aria-label="Limpar produto" onClick={onClick} className="absolute right-1 top-1/2 -translate-y-1/2 p-2"><X className="size-4" /></button>
}

// Busca da lista de produtos: filtra a tabela enquanto se digita
export function NameSearch({ initial = "" }: { initial?: string }) {
    const [term, setTerm] = useState(initial)
    const ref = useRef<HTMLInputElement>(null)
    return (
        <div className="relative sm:w-72">
            <input ref={ref} name="name" autoComplete="off" placeholder="Digite o nome do produto" className={field} value={term} onChange={e => setTerm(e.target.value)} />
            {term && <Clear onClick={() => { setTerm(""); ref.current!.value = ""; ref.current!.form!.requestSubmit(); ref.current!.focus() }} />}
        </div>
    )
}

// Seleção de um produto com sugestões, usada no histórico de movimentações
export function ProductPicker({ id = "", name = "" }: { id?: string; name?: string }) {
    const [selected, setSelected] = useState({ id, name })
    const [term, setTerm] = useState(name)
    const [results, setResults] = useState<{ id: string; name: string }[]>([])
    const [loading, setLoading] = useState(false)
    const hidden = useRef<HTMLInputElement>(null)
    const applied = useRef(id)

    useEffect(() => {
        if (applied.current !== selected.id) {
            applied.current = selected.id
            hidden.current?.form?.requestSubmit()
        }
    }, [selected.id])

    useEffect(() => {
        let active = true // descarta respostas de buscas antigas
        if (selected.id || !term.trim()) { setResults([]); setLoading(false); return }
        const t = setTimeout(async () => {
            setLoading(true)
            const res = await searchProductsAction(term.trim())
            if (active) { setResults(res.data ?? []); setLoading(false) }
        }, 300)
        return () => { active = false; clearTimeout(t) }
    }, [term, selected.id])

    return (
        <div className="relative sm:w-72">
            <input ref={hidden} type="hidden" name="productId" value={selected.id} />
            <input type="hidden" name="produto" value={selected.name} />
            <input aria-label="Produto" autoComplete="off" placeholder="Digite o nome do produto" className={field} value={term} readOnly={!!selected.id}
                onChange={e => setTerm(e.target.value)} onKeyDown={e => { if (e.key === "Enter") e.preventDefault() }} />
            {loading && <Loader2 className="absolute right-3 top-2.5 size-4 animate-spin" />}
            {selected.id && <Clear onClick={() => { setSelected({ id: "", name: "" }); setTerm("") }} />}
            {results.length > 0 && !selected.id && (
                <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-background shadow-lg">
                    {results.map(p => <li key={p.id}><button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { setSelected(p); setTerm(p.name); setResults([]) }}>{p.name}</button></li>)}
                </ul>
            )}
        </div>
    )
}
