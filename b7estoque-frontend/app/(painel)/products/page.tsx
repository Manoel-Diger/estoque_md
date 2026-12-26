import { AutoFilter, NameSearch } from "@/components/auto-filter";
import { Pagination } from "@/components/pagination";
import { PageTitle } from "@/components/page-title";
import { EmptyProducts } from "@/components/products/empty-products";
import { ProductItem } from "@/components/products/product-item";
import { categoryService } from "@/services/category";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { productService } from "@/services/product";
import { Product } from "@/types/product";
import Link from "next/link";

const pageTitle = (
    <PageTitle
        title="Produtos"
        rightSide={
            <Link href="/products/add">
                <Button>Novo Produto</Button>
            </Link>
        }
    />
);

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Page({ searchParams }: Props) {
    const params = await searchParams;
    const name = typeof params.name === 'string' ? params.name : undefined;
    const page = typeof params.page === 'string' ? parseInt(params.page) : 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    const extra = Object.fromEntries(['categoryId', 'low'].map(k => [k, String(params[k] ?? '')]).filter(([, v]) => v));
    const productsRes = await productService.getProducts(offset, limit, name, extra);
    const categories: { id: string; name: string }[] = (await categoryService.getAllCategories(false)).data || [];

    const products = (productsRes.data as Product[]) || [];

    // No products and no active search → show empty state
    if (products.length === 0 && !name && page === 1 && !Object.keys(extra).length) {
        return (
            <div>
                {pageTitle}
                <EmptyProducts />
            </div>
        );
    }

    return (
        <div>
            {pageTitle}
            <AutoFilter>
<NameSearch initial={name} />
<select name="categoryId" aria-label="Categoria" defaultValue={extra.categoryId} className="h-9 rounded-md border bg-background px-3 text-sm"><option value="">Todas as categorias</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
<label className="flex items-center gap-2 text-sm"><input type="checkbox" name="low" value="1" defaultChecked={!!extra.low} />Só estoque baixo ou zerado</label>
<a className="text-sm font-medium text-primary underline" href={`/export?type=products&${new URLSearchParams({ name: name ?? "", ...extra })}`}>Exportar CSV</a>
</AutoFilter>

            {products.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                    Nenhum produto encontrado.
                </div>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nome</TableHead>
                            <TableHead className="hidden lg:block">Categoria</TableHead>
                            <TableHead className="hidden w-25 sm:table-cell">Custo</TableHead>
                            <TableHead className="hidden w-25 sm:table-cell">Venda</TableHead>
                            <TableHead className="w-25">Qt. em Estoque</TableHead>
                            <TableHead className="w-37.5">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((item) => (
                            <ProductItem key={item.id} product={item} />
                        ))}
                    </TableBody>
                </Table>
            )}

            <Pagination 
                disablePrev={page <= 1}
                disableNext={products.length < limit}
             />
        </div>
    );
}
