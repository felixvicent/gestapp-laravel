import {Head, router, usePage} from '@inertiajs/react';
import { transactions } from '@/routes';
import { Button } from '@/components/ui/button';
import { Filter, Plus } from 'lucide-react';
import { PaginatedData } from '@/types/pagination';
import { useState } from 'react';
import { Transaction } from '@/types/transaction';
import {TransactionFilterModal, TransactionFilters} from '@/components/transactions/filter-modal';
import { ColumnProps, Table } from '@/components/_general/table';
import { formatCurrency } from '@/helpers/format';
import { formatDate } from '@/lib/date';
import { DropdownMenu } from '@/components/_general/dropdown-menu';
import { DeleteDialog } from '@/components/delete-dialog';
import { destroy } from '@/routes/transactions';
import { Badge } from '@/components/ui/badge';
import { getContrastColor } from '@/helpers/color';
import { DialogForm } from '@/components/_general/dialog-form';
import { TransactionForm } from '@/components/transactions/form';
import {index} from "@/actions/App/Http/Controllers/TransactionController";

interface CountTransactionData {
    total_revenue: number;
    total_expense: number;
}

interface Props {
    transactions: PaginatedData<Transaction>;
    count: CountTransactionData;
}

export default function Transactions({ transactions, count }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [selectedTransactionToUpdate, setSelectedTransactionToUpdate] =
        useState<Transaction | null>(null);
    const [selectedTransactionToDelete, setSelectedTransactionToDelete] =
        useState<Transaction | null>(null);

    const { filters } = usePage<{ filters: TransactionFilters }>().props;

    const isEmpty = transactions.data.length === 0 && !filters;

    function handleEditModalOpen(transaction: Transaction) {
        setSelectedTransactionToUpdate(transaction);
        setIsModalOpen(true);
    }

    function handleCloseModal() {
        setSelectedTransactionToUpdate(null);
        setIsModalOpen(false);
    }

    function handleDeleteDialogOpen(transaction: Transaction) {
        setSelectedTransactionToDelete(transaction);
    }

    function handleDelete() {
        if (selectedTransactionToDelete == null) return;

        router.delete(destroy(selectedTransactionToDelete.id).url, {
            preserveScroll: true,
            onSuccess: () => setSelectedTransactionToDelete(null),
        });
    }

    function handleCategoryTypeFilter(type: string){
        router.get(index().url, {
            type: !filters.type ? type : null
        });
    }

    const COLUMNS: ColumnProps<Transaction>[] = [
        { key: 'id', title: 'ID', class: 'w-25' },
        {
            key: 'title',
            title: 'Nome',
            render: (transaction) => (
                <div className="flex flex-col gap-2">
                    {transaction.title}
                    <div className="flex flex-wrap gap-1">
                        {transaction.tags.map((tag) => (
                            <Badge
                                key={tag.id}
                                className="px-1.5 py-0 text-[10px] leading-4"
                                style={{
                                    backgroundColor: tag.color,
                                    color: getContrastColor(tag.color),
                                }}
                            >
                                {tag.name}
                            </Badge>
                        ))}
                    </div>
                </div>
            ),
        },
        {
            key: 'value',
            title: 'Valor',
            render: (transaction) => formatCurrency(transaction.value),
        },
        {
            key: 'date',
            title: 'Data',
            render: (transaction) => formatDate(transaction.date),
        },
        {
            key: 'category',
            title: 'Categoria',
            render: (transaction) => transaction.category.name,
        },
        {
            class: 'text-right',
            render: (transaction) => (
                <DropdownMenu
                    options={[
                        {
                            label: 'Editar',
                            onClick: () => handleEditModalOpen(transaction),
                        },
                        {
                            label: 'Apagar',
                            variant: 'destructive',
                            onClick: () => handleDeleteDialogOpen(transaction),
                        },
                    ]}
                />
            ),
        },
    ];

    return (
        <>
            <Head title="Transações" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="sm:flex sm:flex-row sm:items-center sm:justify-between flex flex-col-reverse gap-2">
                    <div className="flex gap-4 justify-between items-center">
                        <div
                            className="flex-1 bg-lime-500/20 border-lime-500 border rounded-md px-2 py-1 text-lime-500 text-sm flex flex-col"
                            onClick={() => handleCategoryTypeFilter('REVENUE')}
                        >
                            <span className="text-xs">Receita</span>
                            <strong>{formatCurrency(count.total_revenue)}</strong>
                        </div>
                        <div
                            className="flex-1 bg-red-500/20 border-red-500 border rounded-md px-2 py-1 text-red-500 text-sm flex flex-col"
                            onClick={() => handleCategoryTypeFilter('EXPENSE')}
                        >
                            <span className="text-xs">Despesa</span>
                            <strong>{formatCurrency(count.total_expense)}</strong>
                        </div>
                    </div>
                    {!isEmpty && (
                        <div className="flex items-center justify-end gap-4">
                            <Button
                                variant="outline"
                                onClick={() => setIsFilterModalOpen(true)}
                            >
                                <Filter />
                                Filtros
                            </Button>
                            <Button onClick={() => setIsModalOpen(true)}>
                                <Plus />
                                Adicionar transação
                            </Button>
                        </div>
                    )}
                </div>

                <Table
                    columns={COLUMNS}
                    data={transactions}
                    emptyProps={{
                        title: 'Nenhuma transação encontrada',
                        description:
                            'Você ainda não possui transações cadastradas. Comece adicionando sua primeira receita ou despesa.',
                        actionText: 'Adicionar transação',
                        action: () => setIsModalOpen(true),
                    }}
                />
            </div>
            <DialogForm
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={
                    !!selectedTransactionToUpdate
                        ? 'Editar transação'
                        : 'Criar transação'
                }
                form={
                    <TransactionForm
                        onCancel={handleCloseModal}
                        transaction={selectedTransactionToUpdate}
                    />
                }
            />
            <TransactionFilterModal
                isOpen={isFilterModalOpen}
                onCloseModal={() => setIsFilterModalOpen(false)}
            />
            <DeleteDialog
                isOpen={!!selectedTransactionToDelete}
                onClose={() => setSelectedTransactionToDelete(null)}
                title="Apagar transação?"
                description={
                    <span>
                        Tem certeza que deseja excluir
                        <strong> {selectedTransactionToDelete?.title}</strong>?
                        Essa ação não poderá ser desfeita.
                    </span>
                }
                onAction={handleDelete}
            />
        </>
    );
}

Transactions.layout = {
    breadcrumbs: [
        {
            title: 'Transações',
            href: transactions(),
        },
    ],
};
