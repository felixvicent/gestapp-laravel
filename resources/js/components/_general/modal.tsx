import { Dialog, DialogContent } from '@/components/ui/dialog';
import Heading from '@/components/heading';
import { ReactNode } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    title?: string;
    contentClassName?: string;
}

export function Modal({
    isOpen,
    onClose,
    children,
    title,
    contentClassName = 'sm:max-w-sm',
}: Props) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className={contentClassName}>
                <div className="space-y-6">
                    <Heading title={title ?? ''} variant="small" />

                    {children}
                </div>
            </DialogContent>
        </Dialog>
    );
}
