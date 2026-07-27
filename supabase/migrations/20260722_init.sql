-- WE4U Database Schema Setup

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. CATEGORIES TABLE
create table if not exists public.categories (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.categories enable row level security;

-- Policies for Categories
create policy "Allow public read access to categories" on public.categories
    for select using (true);

create policy "Allow admin write access to categories" on public.categories
    for all using (auth.jwt() ->> 'role' = 'service_role');


-- 2. PRODUCTS TABLE
create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    price numeric not null check (price >= 0),
    original_price numeric not null check (original_price >= 0),
    category text not null,
    description text not null,
    details text[] default '{}'::text[] not null,
    images text[] default '{}'::text[] not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.products enable row level security;

-- Policies for Products
create policy "Allow public read access to products" on public.products
    for select using (true);

create policy "Allow admin write access to products" on public.products
    for all using (auth.jwt() ->> 'role' = 'service_role');


-- 3. USERS (Profiles) TABLE
create table if not exists public.users (
    id uuid primary key references auth.users(id) on delete cascade,
    email text not null unique,
    role text default 'customer'::text not null check (role in ('customer', 'admin')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.users enable row level security;

-- Policies for Users
create policy "Allow users to read their own profile" on public.users
    for select using (auth.uid() = id);

create policy "Allow users to update their own profile" on public.users
    for update using (auth.uid() = id);

-- Trigger to automatically create profile record
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.users (id, email, role)
    values (new.id, new.email, 'customer');
    return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();



-- 4. ADDRESSES TABLE
create table if not exists public.addresses (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade not null,
    type text default 'shipping'::text not null check (type in ('shipping', 'billing')),
    name text not null,
    phone text not null,
    line1 text not null,
    line2 text,
    city text not null,
    state text not null,
    postal_code text not null,
    country text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.addresses enable row level security;

-- Policies for Addresses
create policy "Allow users to manage their own addresses" on public.addresses
    for all using (auth.uid() = user_id);


-- 5. ORDERS TABLE
create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete set null,
    status text default 'pending'::text not null check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    total numeric not null check (total >= 0),
    discount_amount numeric default 0 not null check (discount_amount >= 0),
    stripe_payment_intent_id text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.orders enable row level security;

-- Policies for Orders
create policy "Allow users to view their own orders" on public.orders
    for select using (auth.uid() = user_id);

create policy "Allow users to insert their own orders" on public.orders
    for insert with check (auth.uid() = user_id);


-- 6. ORDER ITEMS TABLE
create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid references public.orders(id) on delete cascade not null,
    product_id text not null,
    quantity integer not null check (quantity > 0),
    price numeric not null check (price >= 0),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.order_items enable row level security;

-- Policies for Order Items
create policy "Allow users to view their own order items" on public.order_items
    for select using (
        exists (
            select 1 from public.orders
            where orders.id = order_items.order_id and orders.user_id = auth.uid()
        )
    );

create policy "Allow users to insert their own order items" on public.order_items
    for insert with check (
        exists (
            select 1 from public.orders
            where orders.id = order_items.order_id and orders.user_id = auth.uid()
        )
    );


-- 7. CART ITEMS TABLE
create table if not exists public.cart_items (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade not null,
    product_id text not null,
    quantity integer default 1 not null check (quantity > 0),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.cart_items enable row level security;

-- Policies for Cart Items
create policy "Allow users to manage their own cart" on public.cart_items
    for all using (auth.uid() = user_id);


-- 8. WISHLIST TABLE
create table if not exists public.wishlist (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade not null,
    product_id text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, product_id)
);

-- Enable RLS
alter table public.wishlist enable row level security;

-- Policies for Wishlist
create policy "Allow users to manage their own wishlist" on public.wishlist
    for all using (auth.uid() = user_id);


-- 9. DISCOUNT CODES TABLE
create table if not exists public.discount_codes (
    id uuid primary key default gen_random_uuid(),
    code text not null unique,
    type text default 'percentage'::text not null check (type in ('percentage', 'fixed')),
    value numeric not null check (value >= 0),
    active boolean default true not null,
    expires_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.discount_codes enable row level security;

-- Policies for Discount Codes
create policy "Allow authenticated users to read discount codes" on public.discount_codes
    for select using (auth.role() = 'authenticated');

create policy "Allow admin to manage discount codes" on public.discount_codes
    for all using (auth.jwt() ->> 'role' = 'service_role');


-- 10. REVIEWS TABLE
create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),
    product_id text not null,
    user_id uuid references auth.users(id) on delete cascade not null,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text,
    images text[] default '{}'::text[] not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.reviews enable row level security;

-- Policies for Reviews
create policy "Allow public read access to reviews" on public.reviews
    for select using (true);

create policy "Allow users to manage their own reviews" on public.reviews
    for all using (auth.uid() = user_id);


-- Automated triggers for updating timestamps (updated_at)
create or replace function public.handle_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger set_products_updated_at
    before update on public.products
    for each row execute function public.handle_updated_at();

create trigger set_orders_updated_at
    before update on public.orders
    for each row execute function public.handle_updated_at();


-- 11. RATE LIMIT HITS TABLE
create table if not exists public.rate_limit_hits (
    ip_address text not null,
    route text not null,
    hit_count integer default 1 not null,
    reset_at timestamp with time zone not null,
    primary key (ip_address, route)
);

-- Enable RLS
alter table public.rate_limit_hits enable row level security;

-- Policies for Rate Limit Hits
create policy "Allow admin full access to rate_limit_hits" on public.rate_limit_hits
    for all using (auth.jwt() ->> 'role' = 'service_role');

