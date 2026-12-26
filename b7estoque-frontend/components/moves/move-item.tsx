import { reasons } from "@/lib/reason";
import { formatCurrency } from "@/lib/utils";
import { TableCell, TableRow } from "../ui/table";
import { Move } from "@/types/move";

type Props = {
    move: Move;
};

export const MoveItem = ({ move }: Props) => {
    return (
        <TableRow>
            <TableCell>{new Date(move.date || move.createdAt || '').toLocaleDateString('pt-BR')}</TableCell>
            <TableCell>
                <span className={move.type === 'in' ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                    {move.type === 'in' ? 'Entrada' : 'Saída'}
                </span>
                <span className="block text-xs text-muted-foreground">{move.reason ? reasons[move.reason] : "Não classificada"}</span>
            </TableCell>
            <TableCell>{move.productName || move.productId}</TableCell>
            <TableCell>{move.quantity}</TableCell>
            <TableCell>{formatCurrency(move.unitPrice)}</TableCell>
            <TableCell>{formatCurrency(move.total ?? Math.round(move.unitPrice * Number(move.quantity)))}
                {move.reason === "sale" && <span className="block text-xs text-muted-foreground">Lucro {formatCurrency((move.total ?? 0) - Math.round(Number(move.quantity) * (move.unitCost ?? 0)))}</span>}
            </TableCell>
            <TableCell>{move.balanceAfter ?? "—"}</TableCell>
        </TableRow>
    );
};
