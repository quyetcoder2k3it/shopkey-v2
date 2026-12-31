import * as React from 'react';
import { cn } from '@/lib/utils';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
    return (
        <input
            type={type}
            className={cn(
                'flex h-9.5 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-1.5 text-[13px] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all outline-none placeholder:text-muted-foreground/70 hover:border-ring/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50',
                className
            )}
            {...props}
        />
    );
}

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
    return (
        <textarea
            className={cn(
                'flex min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-[13px] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all outline-none placeholder:text-muted-foreground/70 hover:border-ring/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50',
                className
            )}
            {...props}
        />
    );
}

function SelectNative({ className, ...props }: React.ComponentProps<'select'>) {
    return (
        <select
            className={cn(
                'flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-[13px] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all outline-none hover:border-ring/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50',
                className
            )}
            {...props}
        />
    );
}

export { Input, Textarea, SelectNative };
