# Primeton Uniforms

This is a static HTML, CSS and vanilla JavaScript website. Product records can be served by Supabase while the existing customer pages, styles and WhatsApp order message builder remain in place.

## Supabase setup

1. Create a Supabase project on the Free plan.
2. In **Project Settings → API**, copy the project URL and the publishable/anon key into `js/supabase-config.js` (`url` and `anonKey`). These browser values are public; never use a `service_role` or secret key in this website.
3. In the Supabase SQL Editor, run `supabase/migrations/202612300001_products_and_admin.sql`. It creates the product table, indexes, admin membership table, RLS policies, public product image bucket and starter catalog records.
4. In **Authentication → Users**, create the first account with an email and password you control. There is no public account creation form in the site.
5. Grant that account admin access in SQL Editor, replacing the email:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@example.com'
   on conflict (user_id) do nothing;
   ```

   Verify the account was added:

   ```sql
   select u.email from public.admin_users a
   join auth.users u on u.id = a.user_id;
   ```

   Only an operator with SQL Editor access can grant admin membership. The website does not allow users to assign themselves a role.

## Admin and products

Open `admin.html` on the deployed site and sign in. Admin membership is checked against `admin_users` and RLS also checks it on every product and storage write. The admin supports add, edit, hide/show, feature, search/filter and confirmed delete. Product images accept JPG/JPEG, PNG and WebP up to 5 MB each, with previews; the migration creates a public `product-images` bucket because product photos are customer-visible. Existing local images remain valid starter image URLs. Uploaded Supabase images are removed when removed from a record or when their product is deleted.

Products initially have no price and have stock set to zero because the original catalog did not contain those fields. Update price and stock from the admin dashboard as needed. A zero stock value is displayed as “Check availability” to preserve the made-to-order enquiry flow.

## Run and deploy

Serve the project root with any static web server (avoid opening the HTML directly as `file://`). For example, with Python installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. Deploy the project files to the existing static host, including `admin.html`, `css/admin.css`, `js/admin.js`, `js/store.js`, `js/supabase-config.js` and the `supabase` migration directory. Configure the same public Supabase URL/key in the deployed `js/supabase-config.js`. No build step or paid frontend dependency is required. The Supabase JavaScript client is loaded from jsDelivr.

The website uses only Supabase's free project features: Postgres, password authentication and Storage. Current Free quotas include 500 MB database, 1 GB file storage and 50 MB maximum upload size per file; this implementation intentionally sets a stricter 5 MB product-image limit. Free projects can pause after one week of inactivity, so a paused project must be resumed in the Supabase dashboard. Quotas and plan terms can change; review Supabase's [pricing page](https://supabase.com/pricing) before deployment.
