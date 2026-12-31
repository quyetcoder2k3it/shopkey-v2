import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 transition-colors',
    {
        variants: {
            variant: {
                default: 'border-transparent bg-primary/12 text-primary dark:bg-primary/25',
                secondary: 'border-border/60 bg-secondary text-secondary-foreground',
                destructive: 'border-rose-500/20 bg-rose-500/12 text-rose-700 dark:text-rose-400',
                success: 'border-emerald-500/20 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
                warning: 'border-amber-500/25 bg-amber-500/12 text-amber-700 dark:text-amber-400',
                outline: 'text-foreground border-border bg-background',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
);

function Badge({
    className,
    variant,
    ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
