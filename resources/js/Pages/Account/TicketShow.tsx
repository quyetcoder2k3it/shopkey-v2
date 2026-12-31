import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Send } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';

interface TicketDetail {
    id: number;
    ticket_code: string;
    subject: string;
    status: string;
    order_trans_id?: string | null;
    messages: {
        id: number;
        sender_type: 'user' | 'admin';
        message: string;
        created_at: string;
        sender?: { name: string };
    }[];
}

export default function TicketShow({ ticket }: { ticket: TicketDetail }) {
    const form = useForm({ message: '' });

    const handleReply = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/tickets/${ticket.id}/reply`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <AccountLayout>
            <Head title={`Ticket ${ticket.ticket_code}`} />
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <Link href="/tickets" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
                        <ArrowLeft className="size-4" /> Danh sách ticket
                    </Link>
                    <Badge variant={getStatusVariant(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>{ticket.ticket_code} — {ticket.subject}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                            {ticket.messages.map((m) => (
                                <div
                                    key={m.id}
                                    className={`rounded-xl p-4 text-sm ${m.sender_type === 'admin' ? 'bg-primary/10 border border-primary/20 mr-6' : 'bg-muted/60 border border-border ml-6'}`}
                                >
                                    <div className="flex items-center justify-between text-xs mb-1.5">
                                        <span className="font-semibold">
                                            {m.sender_type === 'admin' ? 'Hỗ trợ viên ShopKey' : (m.sender?.name || 'Bạn')}
                                        </span>
                                        <span className="text-muted-foreground">{formatDate(m.created_at)}</span>
                                    </div>
                                    <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={handleReply} className="space-y-3 pt-2 border-t border-border">
                            <Textarea
                                placeholder="Nhập nội dung phản hồi..."
                                value={form.data.message}
                                onChange={(e) => form.setData('message', e.target.value)}
                                required
                            />
                            <Button type="submit" disabled={form.processing}>
                                <Send className="size-4" /> Gửi phản hồi
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AccountLayout>
    );
}
