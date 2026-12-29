-- Primeton Uniforms catalog, admin authorization and public product images.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_product_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_product_admin() from public;
grant execute on function public.is_product_admin() to anon, authenticated;

create table if not exists public.products (
  id text primary key check (length(trim(id)) between 2 and 40),
  name text not null check (length(trim(name)) between 1 and 180),
  description text not null default '',
  short_description text not null default '',
  price numeric(12,2) check (price is null or price >= 0),
  original_price numeric(12,2) check (original_price is null or original_price >= 0),
  category text not null check (category in ('printed-tshirt','apron','school','industrial')),
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  colours jsonb not null default '[{"name":"Standard","hex":"#001F5B"}]'::jsonb,
  fabric text not null default 'Please enquire',
  sizes jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_public_category_idx on public.products(category) where is_active;
create index if not exists products_public_featured_idx on public.products(is_featured) where is_active;
create index if not exists products_updated_at_idx on public.products(updated_at desc);
create or replace function public.set_product_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_product_updated_at();

alter table public.products enable row level security;
alter table public.admin_users enable row level security;
drop policy if exists "Public reads active products" on public.products;
create policy "Public reads active products" on public.products for select to anon, authenticated
using (is_active or public.is_product_admin());
drop policy if exists "Admins insert products" on public.products;
create policy "Admins insert products" on public.products for insert to authenticated
with check (public.is_product_admin());
drop policy if exists "Admins update products" on public.products;
create policy "Admins update products" on public.products for update to authenticated
using (public.is_product_admin()) with check (public.is_product_admin());
drop policy if exists "Admins delete products" on public.products;
create policy "Admins delete products" on public.products for delete to authenticated
using (public.is_product_admin());
drop policy if exists "Admins can read own admin membership" on public.admin_users;
create policy "Admins can read own admin membership" on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admin_users to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public reads product images" on storage.objects;
create policy "Public reads product images" on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and public.is_product_admin());
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated
using (bucket_id = 'product-images' and public.is_product_admin())
with check (bucket_id = 'product-images' and public.is_product_admin());
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and public.is_product_admin());

-- Existing catalog migrated as starter data. Admins can add prices and stock after setup.
insert into public.products (id,name,category,short_description,description,images,colours,fabric,sizes,specifications,is_featured,stock)
values
('PRT-001','Custom Printed Round Neck T-Shirt','printed-tshirt','Full-colour custom printed round neck t-shirt for schools, corporates and events.','Made from 100% combed cotton. Available with screen printing, DTG or sublimation printing for vibrant, long-lasting designs.','["assets/blue bolo.jpeg","assets/blue bolo back.jpeg"]','[{"name":"White","hex":"#FFFFFF"},{"name":"Black","hex":"#111111"},{"name":"Navy Blue","hex":"#001F5B"},{"name":"Royal Blue","hex":"#4169E1"},{"name":"Red","hex":"#CC0000"}]','100% Combed Cotton (180 GSM)','["XS","S","M","L","XL","XXL","3XL"]','{"GSM":"180 GSM","Print Types":"Screen Print / DTG / Sublimation","Neck":"Ribbed Round Neck","MOQ":"25 pieces per design"}',true,0),
('PRT-002','Custom Printed Polo T-Shirt','printed-tshirt','Pique polo t-shirt with custom logo print or embroidery for corporate and institutional use.','Made from premium pique cotton. Ideal for corporate teams, school staff and brand events.','["assets/black polo.jpeg","assets/black polo back.jpeg"]','[{"name":"White","hex":"#FFFFFF"},{"name":"Black","hex":"#111111"},{"name":"Navy Blue","hex":"#001F5B"}]','100% Pique Cotton (200 GSM)','["XS","S","M","L","XL","XXL","3XL"]','{"GSM":"200 GSM","Collar":"Ribbed Polo Collar","MOQ":"25 pieces per colour"}',true,0),
('APR-001','Full-Length Bib Apron','apron','Durable full-length bib apron with adjustable neck strap and waist ties.','Crafted from heavy-duty canvas cotton. Adjustable neck strap, long waist ties and large front pocket.','["assets/blue appron front.jpeg","assets/blue appron back.jpeg"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Black","hex":"#111111"},{"name":"White","hex":"#FFFFFF"}]','100% Canvas Cotton (280 GSM)','["Free Size (Adjustable)","S-M","L-XL","XXL-3XL"]','{"GSM":"280 GSM","Length":"Full Length (Knee)","MOQ":"25 pieces per colour"}',true,0),
('APR-002','Waist Apron','apron','Short waist apron with multi-pocket design for restaurant servers, baristas and salon staff.','Adjustable waistband with two tie strings. Three-pocket layout for order pads, pens and tools.','["assets/blue appron front.jpeg","assets/blue appron back.jpeg"]','[{"name":"Black","hex":"#111111"},{"name":"Navy Blue","hex":"#001F5B"}]','Cotton-Polyester Blend (200 GSM)','["Free Size (Adjustable)"]','{"GSM":"200 GSM","Length":"Waist (Hip Length)","Pockets":"3 Front Pockets"}',false,0),
('SCH-001','Classic School Formal Shirt','school','Crisp, durable formal shirt designed for daily school wear.','Tailored from a premium cotton-polyester blend. Reinforced collar and cuffs.','["https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=700&q=80&auto=format&fit=crop"]','[{"name":"White","hex":"#FFFFFF"},{"name":"Sky Blue","hex":"#87CEEB"}]','Cotton-Polyester Blend (60% Cotton, 40% Polyester)','["XS","S","M","L","XL","XXL","Age 6-8","Age 8-10"]','{"GSM":"130 GSM","Collar":"Classic Spread Collar","MOQ":"50 pieces per colour"}',true,0),
('SCH-002','School Uniform Trousers','school','Neat flat-front school trousers with elasticated waist option.','Flat-front design with belt loops and optional elasticated waistband. Crease-resistant fabric.','["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Charcoal","hex":"#36454F"}]','Poly-Viscose Blend (65% Polyester, 35% Viscose)','["Age 6-8","Age 8-10","Age 10-12","S","M","L","XL"]','{"GSM":"200 GSM","Pockets":"2 Side + 1 Back","MOQ":"50 pieces per colour"}',false,0),
('SCH-003','School Uniform Skirt','school','A-line pleated skirt ideal for primary and secondary school girls.','Classic A-line silhouette with knife pleats. Internal elastic waistband.','["https://images.unsplash.com/photo-1605140699490-c1b614cc4001?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Grey","hex":"#888888"}]','Poly-Viscose Blend (65% Polyester, 35% Viscose)','["Age 6-8","Age 8-10","Age 10-12","XS","S","M","L"]','{"Style":"A-Line Pleated","Length":"Knee Length","MOQ":"50 pieces per colour"}',true,0),
('SCH-004','School Blazer','school','Structured school blazer with school crest embroidery option.','Made from premium suiting fabric. Notch lapels, two-button fastening and patch pockets.','["https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Dark Green","hex":"#1B4332"}]','Wool-Polyester Blend (50% Wool, 50% Polyester)','["Age 10-12","Age 12-14","XS","S","M","L","XL"]','{"Style":"Two-Button Notch Lapel","MOQ":"25 pieces per colour"}',true,0),
('SCH-005','School Uniform Tie','school','Classic striped school tie in durable woven polyester with clip-on option.','Available in custom stripe combinations to match school colours.','["https://images.unsplash.com/photo-1553484771-047a44eab27c?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy & Gold Stripe","hex":"#001F5B"},{"name":"Maroon & White Stripe","hex":"#6B0000"}]','100% Woven Polyester','["Junior (Clip-On)","Standard"]','{"Width":"7 cm","Clip-On Option":"Available","MOQ":"50 pieces per design"}',false,0),
('SCH-006','Complete School Uniform Set','school','Full school uniform bundle with shirt, trousers/skirt, tie and blazer.','Complete bundle: formal shirt, trousers or skirt, woven tie and structured blazer.','["https://images.unsplash.com/photo-1600792175842-4fa8ae4b36ba?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy & White","hex":"#001F5B"},{"name":"Grey & White","hex":"#888888"}]','Mixed: Cotton-Poly Shirt, Poly-Viscose Bottom, Wool-Poly Blazer','["Age 6-8","Age 8-10","Age 10-12","XS","S","M","L","XL"]','{"Bundle":"Shirt + Trouser/Skirt + Tie + Blazer","MOQ":"25 sets per colour"}',true,0),
('IND-001','Industrial Workwear Shirt','industrial','Heavy-duty work shirt with reinforced stitching and chest pockets.','Double-stitched seams, reinforced elbow patches and deep chest pockets.','["https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Royal Blue","hex":"#4169E1"}]','100% Cotton Drill (240 GSM)','["S","M","L","XL","XXL","3XL","4XL"]','{"GSM":"240 GSM","Stitch":"Triple-Needle Reinforced","MOQ":"50 pieces per colour"}',true,0),
('IND-002','Hi-Vis Safety Jacket','industrial','High-visibility safety jacket with reflective strips.','Fluorescent polyester shell with 360 degree reflective strips.','["https://images.unsplash.com/photo-1581094488379-6a10d04c0f04?w=700&q=80&auto=format&fit=crop"]','[{"name":"Fluorescent Yellow","hex":"#FFFF00"},{"name":"Fluorescent Orange","hex":"#FF4500"}]','100% Polyester Oxford with Reflective Tape','["S","M","L","XL","XXL","3XL"]','{"Reflective Tape":"360 degree Silver Strips","MOQ":"25 pieces per colour"}',true,0),
('IND-003','Industrial Cargo Trousers','industrial','Multi-pocket cargo trousers in heavy cotton drill with reinforced knees.','2 cargo pockets, 2 rear pockets and 2 knee pad pockets. Triple-stitched seams.','["https://images.unsplash.com/photo-1565084888279-aca607bb8b30?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Dark Grey","hex":"#555555"}]','100% Cotton Drill (280 GSM)','["S","M","L","XL","XXL","3XL","4XL"]','{"GSM":"280 GSM","Pockets":"2 Cargo + 2 Rear + 2 Knee Pad"}',false,0),
('IND-004','Full-Body Coverall','industrial','One-piece industrial coverall with zip front for maintenance and automotive work.','Heavy-duty two-way zip, elastic waistband and adjustable cuffs.','["https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Royal Blue","hex":"#4169E1"}]','100% Cotton Twill (260 GSM)','["S","M","L","XL","XXL","3XL","4XL"]','{"GSM":"260 GSM","Closure":"Two-Way Heavy Zip","Pockets":"6 Total"}',true,0),
('IND-005','Industrial Winter Jacket','industrial','Padded industrial jacket with water-resistant shell for cold weather site work.','Water-resistant ripstop outer shell with thermal fleece lining.','["https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=700&q=80&auto=format&fit=crop"]','[{"name":"Navy Blue","hex":"#001F5B"},{"name":"Black","hex":"#111111"}]','Ripstop Polyester Outer + Thermal Fleece Lining','["S","M","L","XL","XXL","3XL"]','{"Outer":"Water-Resistant Ripstop","Inner":"Thermal Fleece","MOQ":"25 pieces per colour"}',false,0)
on conflict (id) do nothing;
