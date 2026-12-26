export type MoveType = 'in' | 'out';

export type Move = {
    id: string;
    productId: string;
    productName?: string;
    userId: string;
    type: MoveType;
    quantity: number;
    unitPrice: number;
    total?: number | null;
    reason?: string | null;
    unitCost?: number | null;
    balanceAfter?: string | null;
    date?: string;
    createdAt?: string;
};

export type MovePayload = {
    productId: string;
    type: MoveType;
    quantity: number;
    unitPrice?: number;
    reason: string;
};
