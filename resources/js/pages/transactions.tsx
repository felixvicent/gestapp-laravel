import { Head, router, usePage } from '@inertiajs/react';
import { transactions } from '@/routes';
import { Button } from '@/components/ui/button';
import { Filter, Plus } from 'lucide-react';
import { PaginatedData } from '@/types/pagination';
import { useState } from 'react';
import { Transaction } from '@/types/transaction';
import {
    TransactionFilterModal,
    TransactionFilters,
} from '@/components/transactions/filter-modal';
import { formatCurrency } from '@/helpers/format';
import { Modal } from '@/components/_general/modal';
import { TransactionForm } from '@/components/transactions/form';
import { index } from '@/actions/App/Http/Controllers/Transactions/TransactionController';
import { TransactionTable } from '@/components/transactions/table';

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

    const { filters } = usePage<{ filters: TransactionFilters }>().props;

    const isEmpty = transactions.data.length === 0 && !filters;

    function handleCloseModal() {
        setIsModalOpen(false);
    }

    function handleCategoryTypeFilter(type: string) {
        router.get(index().url, {
            type: !filters.type ? type : null,
        });
    }

    return (
        <>
            <Head title="Transações" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col-reverse gap-2 sm:flex sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center justify-between gap-4">
                        <div
                            className="flex flex-1 flex-col rounded-md border border-lime-500 bg-lime-500/20 px-2 py-1 text-sm text-lime-500"
                            onClick={() => handleCategoryTypeFilter('REVENUE')}
                        >
                            <span className="text-xs">Receita</span>
                            <strong>
                                {formatCurrency(count.total_revenue)}
                            </strong>
                        </div>
                        <div
                            className="flex flex-1 flex-col rounded-md border border-red-500 bg-red-500/20 px-2 py-1 text-sm text-red-500"
                            onClick={() => handleCategoryTypeFilter('EXPENSE')}
                        >
                            <span className="text-xs">Despesa</span>
                            <strong>
                                {formatCurrency(count.total_expense)}
                            </strong>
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

                <TransactionTable transactions={transactions} />
            </div>
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title="Criar transação"
            >
                <TransactionForm onCancel={handleCloseModal} />
            </Modal>
            <TransactionFilterModal
                isOpen={isFilterModalOpen}
                onCloseModal={() => setIsFilterModalOpen(false)}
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
