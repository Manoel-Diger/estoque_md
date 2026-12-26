import { AutoFilter, ProductPicker } from "@/components/auto-filter";
import { Pagination } from "@/components/pagination";
import { PageTitle } from "@/components/page-title";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { moveService } from "@/services/move";
import { Move } from "@/types/move";
import { MoveItem } from "@/components/moves/move-item";
import Link from "next/link";

const pageTitle = (
    <PageTitle
        title="Movimentações"
        rightSide={
            <Link href="/moves/add">
                <Button>Nova Movimentação</Button>
            </Link>
        }
    />
);

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Page({ searchParams }: Props) {
    const params = await searchParams;
    const page = typeof params.page === 'string' ? parseInt(params.page) : 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    const filters = Object.fromEntries(['type', 'productId', 'produto', 'startDate', 'endDate'].map(k => [k, String(params[k] ?? '')]).filter(([, v]) => v));
    const movesRes = await moveService.getMoves(offset, limit, filters.productId, filters);
    const moves = (movesRes.data as Move[]) || [];

    if (moves.length === 0 && page === 1 && !Object.keys(filters).length) {
        return (
            <div>
                {pageTitle}
                <EmptyState
                    message="Nenhuma movimentação registrada."
                    label="Nova Movimentação"
                    href="/moves/add"
                />
            </div>
        );
    }

    return (
        <div>
            {pageTitle}
            <AutoFilter>
<ProductPicker id={filters.productId} name={filters.produto} />
<select name="type" aria-label="Tipo" defaultValue={filters.type} className="h-9 rounded-md border bg-background px-3 text-sm"><option value="">Entradas e saídas</option><option value="in">Entradas</option><option value="out">Saídas</option></select>
<input type="date" name="startDate" aria-label="Início" defaultValue={filters.startDate} className="h-9 rounded-md border bg-background px-3 text-sm" />
<input type="date" name="endDate" aria-label="Fim" defaultValue={filters.endDate} className="h-9 rounded-md border bg-background px-3 text-sm" />
<a className="text-sm font-medium text-primary underline" href={`/export?type=moves&${new URLSearchParams(filters)}`}>Exportar CSV</a>
</AutoFilter>
            {moves.length === 0 && <p className="py-4 text-muted-foreground">Nenhuma movimentação para estes filtros.</p>}

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Produto</TableHead>
                        <TableHead>Qtd</TableHead>
                        <TableHead>Valor Unit.</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Saldo</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {moves.map((item) => (
                        <MoveItem key={item.id} move={item} />
                    ))}
                </TableBody>
            </Table>

            <Pagination 
                disablePrev={page <= 1}
                disableNext={moves.length < limit}
             />
        </div>
    );
}
