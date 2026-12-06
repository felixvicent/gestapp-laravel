import {
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { PaginatedDataLink } from '@/types/pagination';
import { generatePagination } from '@/helpers/pagination';

interface Props {
    prevPageUrl: string | null;
    nextPageUrl: string | null;
    links: PaginatedDataLink[];
    lastPage: number;
    onPageChange?: (page: number) => void;
}
export function Pagination({
    prevPageUrl,
    links,
    nextPageUrl,
    lastPage,
    onPageChange,
}: Props) {
    if (lastPage <= 1) return;

    const activeLinkPage: number = links.find((link) => link.active)?.page ?? 0;

    return (
        <PaginationContent>
            {prevPageUrl && (
                <PaginationItem>
                    <PaginationPrevious
                        href={onPageChange ? undefined : (prevPageUrl ?? '#')}
                        onClick={() =>
                            onPageChange
                                ? onPageChange(activeLinkPage - 1)
                                : undefined
                        }
                    />
                </PaginationItem>
            )}
            {generatePagination(links).map((link) => (
                <PaginationItem key={link.label}>
                    <PaginationLink
                        isActive={link.active}
                        href={onPageChange ? undefined : (link.url ?? '#')}
                        onClick={() =>
                            onPageChange
                                ? onPageChange(link.page ?? 0)
                                : undefined
                        }
                    >
                        {link.label}
                    </PaginationLink>
                </PaginationItem>
            ))}
            {nextPageUrl && (
                <PaginationItem>
                    <PaginationNext
                        href={onPageChange ? undefined : (nextPageUrl ?? '#')}
                        onClick={() =>
                            onPageChange
                                ? onPageChange(activeLinkPage + 1)
                                : undefined
                        }
                    />
                </PaginationItem>
            )}
        </PaginationContent>
    );
}
