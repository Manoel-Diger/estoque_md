import { AutoFilter } from "@/components/auto-filter";
import { Pagination } from "@/components/pagination";
import { PageTitle } from "@/components/page-title";
import { CategoryItem } from "@/components/categories/category-item";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { categoryService } from "@/services/category";
import { Category } from "@/types/category";
import Link from "next/link";

const pageTitle = (
    <PageTitle
        title="Categorias"
        rightSide={
            <Link href="/categories/add">
                <Button>Nova Categoria</Button>
            </Link>
        }
    />
);

export default async function Page({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
    const { name = "" } = await searchParams;
   
    const categoriesRes = await categoryService.getAllCategories(true);
    const categories = (categoriesRes.data as Category[]) || [];

    if (categories.length === 0) {
        return (
            <div>
                {pageTitle}
                <EmptyState
                    message="Nenhuma categoria cadastrada."
                    label="Nova Categoria"
                    href="/categories/add"
                />
            </div>
        );
    }

    return (
        <div>
            {pageTitle}
            <AutoFilter>
<input name="name" placeholder="Buscar categoria" defaultValue={name} className="h-9 rounded-md border bg-background px-3 text-sm" />
<a className="text-sm font-medium text-primary underline" href={`/export?type=categories&`}>Exportar CSV</a>
</AutoFilter>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Produtos</TableHead>
                        <TableHead className="w-37.5">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {categories.filter(c => c.name.toLowerCase().includes(name.toLowerCase())).map((item) => (
                        <CategoryItem key={item.id} category={item} />
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
