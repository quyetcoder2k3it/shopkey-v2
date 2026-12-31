import type { CurrencyItem } from '@/types';

let currentCurrency: CurrencyItem | null = null;

export function setActiveCurrency(currency?: CurrencyItem | null): void {
    currentCurrency = currency || null;
}

export function getFlagUrl(langCode?: string | null): string {
    const map: Record<string, string> = {
        vi: 'vn',
        en: 'us',
        zh: 'cn',
        'zh-cn': 'cn',
        'zh-tw': 'tw',
        ja: 'jp',
        ko: 'kr',
        th: 'th',
        fr: 'fr',
        de: 'de',
        es: 'es',
        ru: 'ru',
        id: 'id',
        ms: 'my',
        km: 'kh',
        lo: 'la',
    };
    const code = (langCode || 'vi').toLowerCase();
    const cc = map[code] || code.slice(0, 2);
    return `https://flagcdn.com/24x18/${cc}.png`;
}

export function getAvatarUrl(name?: string | null, bg = '2563eb'): string {
    const label = encodeURIComponent((name || 'User').trim());
    return `https://ui-avatars.com/api/?name=${label}&background=${bg}&color=fff&bold=true`;
}

export function formatCurrency(amount: number | string | undefined | null, currency?: CurrencyItem | null): string {
    const num = Number(amount || 0);
    const cur = currency || currentCurrency;

    if (cur && cur.code !== 'VND') {
        const converted = num * Number(cur.rate || 1);
        const formatted = converted.toLocaleString('en-US', {
            minimumFractionDigits: converted < 10 ? 2 : 0,
            maximumFractionDigits: 2,
        });
        return `${cur.symbol_left || ''}${formatted}${cur.symbol_right || ''}`;
    }

    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(num);
}

export function formatDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatShortDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export function getStatusLabel(status: string): string {
    const map: Record<string, string> = {
        completed: 'Hoàn thành',
        pending: 'Chờ xử lý',
        processing: 'Đang xử lý',
        cancelled: 'Đã hủy',
        refunded: 'Đã hoàn tiền',
        waiting: 'Chờ thanh toán',
        expired: 'Hết hạn',
        open: 'Đang mở',
        answered: 'Đã trả lời',
        closed: 'Đã đóng',
        rejected: 'Từ chối',
        approved: 'Đã duyệt',
        paid: 'Đã thanh toán',
    };
    return map[status] || status;
}

export function getStatusVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' {
    switch (status) {
        case 'completed':
        case 'approved':
        case 'paid':
            return 'success';
        case 'pending':
        case 'processing':
        case 'waiting':
        case 'open':
            return 'warning';
        case 'answered':
            return 'default';
        case 'cancelled':
        case 'refunded':
        case 'rejected':
        case 'expired':
            return 'destructive';
        default:
            return 'secondary';
    }
}
