import { Head, usePage } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { MonthlyTransactionsGraph } from '@/components/dashboard/monthly-transactions-graph';
import { TransactionCard } from '@/components/dashboard/transaction-card';
import { DashboardFilter } from '@/components/dashboard/filter';
import { TransactionByCategory } from '@/components/dashboard/transaction-by-category';
import { TransactionByTag } from '@/components/dashboard/transaction-by-tag';
import { Modal } from '@/components/_general/modal';
import { useEffect, useState } from 'react';
import { TransactionFilters } from '@/components/transactions/filter-modal';
import { TransactionTable } from '@/components/transactions/table';
import { PaginatedData } from '@/types/pagination';
import { Transaction } from '@/types/transaction';
import api from '@/lib/axios';
import { index } from '@/actions/App/Http/Controllers/Transactions/TransactionRestController';
import { DashboardFilter as DashboardFilterType } from '@/types/dashboard-filter';

export interface TransactionVariation {
    currentTotal: number;
    previousTotal: number;
    variation?: number;
}

export interface TransactionByCategory {
    total: number;
    category: string;
}

export interface TransactionByTag {
    total: number;
    tag: string;
    color: string;
    tag_id: number;
}

interface Props {
    expenseVariation: TransactionVariation;
    revenueVariation: TransactionVariation;
    expenseByCategory: TransactionByCategory[];
    revenueByCategory: TransactionByCategory[];
    expenseByTag: TransactionByTag[];
    revenueByTag: TransactionByTag[];
}

export default function Dashboard({
    expenseVariation,
    revenueVariation,
    expenseByCategory,
    revenueByCategory,
    expenseByTag,
    revenueByTag,
}: Props) {
    const [listParams, setListParams] = useState<TransactionFilters>();
    const [transactions, setTransactions] =
        useState<PaginatedData<Transaction>>();
    const [modalTitle, setModalTitle] = useState('');

    const { filters } = usePage<{ filters: DashboardFilterType }>().props;

    useEffect(() => {
        if (listParams == undefined) return;
        async function fetchTransaction(): Promise<void> {
            const response = await api.get<PaginatedData<Transaction>>(
                index().url,
                {
                    params: listParams,
                },
            );

            setTransactions(response.data);
        }
        void fetchTransaction();
    }, [listParams]);

    function handlePageChange(page: number) {
        setListParams({
            ...listParams,
            page,
        });
    }

    function getMonthDateRange(month: number) {
        const year = new Date().getFullYear();
        const beginDate = new Date(year, month - 1, 1)
            .toISOString()
            .split('T')[0];
        const endDate = new Date(year, month, 0).toISOString().split('T')[0];

        return { beginDate, endDate };
    }

    function getMonthName(month: number) {
        const name = new Date(
            new Date().getFullYear(),
            month - 1,
            1,
        ).toLocaleDateString('pt-BR', { month: 'long' });

        return name.charAt(0).toUpperCase() + name.slice(1);
    }

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex justify-end">
                    <DashboardFilter />
                </div>
                <div className="grid auto-rows-min gap-4 md:grid-cols-2">
                    <TransactionCard
                        title="Receitas do período"
                        variation={revenueVariation}
                        type="REVENUE"
                        onClick={() => {
                            setListParams({
                                type: 'REVENUE',
                                beginDate: filters.beginDate,
                                endDate: filters.endDate,
                            });
                            setModalTitle('Receita do periodo');
                        }}
                    />
                    <TransactionCard
                        title="Despesas do período"
                        variation={expenseVariation}
                        type="EXPENSE"
                        onClick={() => {
                            setListParams({
                                type: 'EXPENSE',
                                beginDate: filters.beginDate,
                                endDate: filters.endDate,
                            });
                            setModalTitle('Despesas do periodo');
                        }}
                    />
                </div>

                <MonthlyTransactionsGraph
                    handleClick={(month: number) => {
                        const { beginDate, endDate } = getMonthDateRange(month);
                        setListParams({
                            beginDate,
                            endDate,
                        });
                        setModalTitle(
                            `Receitas e Despesas - ${getMonthName(month)}`,
                        );
                    }}
                />

                <div className="grid auto-rows-min gap-4 md:grid-cols-2">
                    <TransactionByCategory
                        transactions={revenueByCategory}
                        title="Receitas por categoria"
                        handleClick={(categoryId) => {
                            setListParams({
                                categories: [categoryId],
                                beginDate: filters.beginDate,
                                endDate: filters.endDate,
                            });
                        }}
                    />
                    <TransactionByCategory
                        transactions={expenseByCategory}
                        title="Despesas por categoria"
                        handleClick={(categoryId) => {
                            setListParams({
                                categories: [categoryId],
                                beginDate: filters.beginDate,
                                endDate: filters.endDate,
                            });
                        }}
                    />
                </div>

                <div className="grid auto-rows-min gap-4 md:grid-cols-2">
                    <TransactionByTag
                        transactions={revenueByTag}
                        title="Receitas por tag"
                        handleClick={(tagId) => {
                            setListParams({
                                tags: [tagId],
                                beginDate: filters.beginDate,
                                endDate: filters.endDate,
                            });
                        }}
                    />
                    <TransactionByTag
                        transactions={expenseByTag}
                        title="Despesas por tag"
                        handleClick={(tagId) => {
                            setListParams({
                                tags: [tagId],
                                beginDate: filters.beginDate,
                                endDate: filters.endDate,
                            });
                        }}
                    />
                </div>
            </div>
            <Modal
                isOpen={!!listParams}
                onClose={() => setListParams(undefined)}
                contentClassName="sm:max-w-[900px]"
                title={modalTitle}
            >
                <TransactionTable
                    transactions={transactions}
                    onPageChange={handlePageChange}
                />
            </Modal>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
