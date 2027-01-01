export interface AuthUser {
    id: number;
    name: string;
    username: string;
    email: string;
    phone?: string | null;
    balance: number;
    total_deposit: number;
    total_spent: number;
    affiliate_balance: number;
    ref_code: string;
    role: string;
    is_admin: boolean;
}

export interface Category {
    id: number;
    parent_id?: number | null;
    name: string;
    slug: string;
    icon?: string | null;
    image?: string | null;
    description?: string | null;
    sort_order?: number;
    status?: boolean;
    products_count?: number;
    parent?: { id: number; name: string } | null;
    children?: Category[];
}

export interface ProductCardData {
    id: number;
    name: string;
    slug: string;
    short_description?: string | null;
    image?: string | null;
    category?: { id: number; name: string; slug: string } | null;
    min_price: number;
    original_price: number;
    has_instant: boolean;
    total_stock: number;
    rating: number;
    rating_count: number;
    sold: number;
    plans_count: number;
    first_plan_id?: number | null;
}

export interface ProductPlan {
    id: number;
    product_id: number;
    name: string;
    description?: string | null;
    duration_type: 'day' | 'month' | 'year' | 'lifetime';
    duration_value?: number | null;
    duration_label: string;
    cost_price: number;
    price: number;
    sale_price: number;
    effective_price: number;
    is_instant: boolean;
    requires_customer_input: boolean;
    customer_input_label?: string | null;
    status: boolean;
    available_stocks_count?: number;
    stocks_count?: number;
}

export interface ProductDetail {
    id: number;
    category_id?: number | null;
    name: string;
    slug: string;
    short_description?: string | null;
    description?: string | null;
    image?: string | null;
    rating: number;
    rating_count: number;
    sold: number;
    category?: Category | null;
    active_plans: ProductPlan[];
    reviews: ProductReview[];
}

export interface ProductReview {
    id: number;
    rating: number;
    comment: string;
    created_at: string;
    user?: { id: number; name: string; username: string };
}

export interface Pagination<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

export interface LanguageItem {
    id: number;
    name: string;
    code: string;
    flag?: string | null;
    is_default: boolean;
}

export interface CurrencyItem {
    id: number;
    name: string;
    code: string;
    symbol_left?: string | null;
    symbol_right?: string | null;
    rate: number;
    is_default: boolean;
}

export interface PageProps {
    auth: { user: AuthUser | null };
    counts: { cart: number; favorites: number; tickets: number };
    adminBadges?: { pending_orders: number; pending_reviews: number };
    navCategories: Category[];
    navProducts?: { id: number; name: string; slug: string; category_id?: number | null }[];
    languages?: LanguageItem[];
    activeLanguage?: LanguageItem | null;
    currencies?: CurrencyItem[];
    activeCurrency?: CurrencyItem | null;
    siteSettings: Record<string, string>;
    flash: { success?: string | null; error?: string | null };
    [key: string]: unknown;
}
