import { ColumnProps, Table } from '@/components/_general/table';
import { Transaction } from '@/types/transaction';
import { Badge } from '@/components/ui/badge';
import { getContrastColor } from '@/helpers/color';
import { formatCurrency } from '@/helpers/format';
import { formatDate } from '@/lib/date';
import { DropdownMenu } from '@/components/_general/dropdown-menu';
import { useState } from 'react';
import { PaginatedData } from '@/types/pagination';
import { TransactionForm } from '@/components/transactions/form';
import { Modal } from '@/components/_general/modal';
import { DeleteDialog } from '@/components/delete-dialog';
import { router } from '@inertiajs/react';
import { destroy } from '@/routes/transactions';

interface Props {
    transactions?: PaginatedData<Transaction>;
    onPageChange?: (page: number) => void;
}

export function TransactionTable({ transactions, onPageChange }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTransactionToUpdate, setSelectedTransactionToUpdate] =
        useState<Transaction | null>(null);
    const [selectedTransactionToDelete, setSelectedTransactionToDelete] =
        useState<Transaction | null>(null);

    function handleEditModalOpen(transaction: Transaction) {
        setSelectedTransactionToUpdate(transaction);
        setIsModalOpen(true);
    }

    function handleDeleteDialogOpen(transaction: Transaction) {
        setSelectedTransactionToDelete(transaction);
    }

    function handleCloseModal() {
        setSelectedTransactionToUpdate(null);
        setIsModalOpen(false);
    }

    function handleDelete() {
        if (selectedTransactionToDelete == null) return;

        router.delete(destroy(selectedTransactionToDelete.id).url, {
            preserveScroll: true,
            onSuccess: () => setSelectedTransactionToDelete(null),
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
            <Table
                columns={COLUMNS}
                data={transactions}
                onPageChange={onPageChange}
                emptyProps={{
                    title: 'Nenhuma transação encontrada',
                    description:
                        'Você ainda não possui transações cadastradas. Comece adicionando sua primeira receita ou despesa.',
                    actionText: 'Adicionar transação',
                    action: () => setIsModalOpen(true),
                }}
            />
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={
                    selectedTransactionToUpdate
                        ? 'Editar transação'
                        : 'Criar transação'
                }
            >
                <TransactionForm
                    onCancel={handleCloseModal}
                    transaction={selectedTransactionToUpdate}
                />
            </Modal>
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
