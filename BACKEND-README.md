# Deep Optical backend and admin panel

## Run it on this computer

1. Install Node.js 18 or newer if it is not already installed.
2. Double-click `start.bat` and enter a private admin password with at least 10 characters. The password is requested each time the backend starts; it is not written into the project.
3. Keep the terminal window open while using the site.
4. Open the storefront at <http://127.0.0.1:3000> and the admin panel at <http://127.0.0.1:3000/admin.html>.

The backend creates `backend-data/products.json` and `backend-data/orders.json` on first run. Keep that folder when backing up the shop. Orders and stock live on this computer while the server runs. `Ctrl+C` in the terminal stops it.

## Admin features

- Sign in with the password entered in `start.bat`.
- Search and edit product name, brand, category, style, image path/URL, price, stock quantity, and whether the listing is shown.
- Add products. New and edited products are served to both the main catalog and the lower design selector.
- Review orders with customer name, phone, address, requested products, time, total when prices are set, and update order status.
- The order page sends the saved order reference to WhatsApp after the customer submits. Set stock to a number to track/decrement it; leave stock blank if it is unknown. Products with zero stock cannot be ordered.

The provided PDFs did not include confirmed prices or live stock counts, so existing listings start with price and stock as **unknown**. Set both in the admin panel. Orders with no set product price are saved as quote requests.

## Public hosting

### Vercel

Vercel does not keep writes to a project's files between serverless invocations. The root `server.js` is for local use; Vercel uses the separate function handlers in `api/`. The storefront can display its bundled catalog before a database is connected, but order saving, cloud admin login, product edits, stock changes, and uploaded product images need a persistent database.

1. Create a Supabase project that belongs to this shop. Do not use a different site's database.
2. In that project's SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql` to create tables/storage and load the 95 current catalog items.
3. In Vercel → Project → Settings → Environment Variables, add these for Production (and Preview if needed):
   - `SUPABASE_URL` — Project URL from Supabase Project Settings → API.
   - `SUPABASE_SERVICE_ROLE_KEY` — secret service-role key from the same API settings. Keep it server-side; never add it to frontend code or a GitHub file.
   - `ADMIN_PASSWORD` — a new private password of at least 10 characters.
   - `SESSION_SECRET` — a separate random secret, at least 32 characters.
4. Confirm the Vercel project's Root Directory is the repository root and Framework Preset is **Other**, then redeploy the `main` branch.

`/api/health` reports whether the database environment is configured. If it is not, the public site still serves the bundled catalog and order requests fall back to WhatsApp; cloud orders and the admin panel show a setup message. After the database and Vercel environment variables are set, the serverless APIs save orders and product changes to Supabase. The service-role key is only read by server-side functions.

The local `start.bat` backend runs `local-backend/server.js` and stores local data in `backend-data/`. It is kept out of Vercel's root so Vercel serves `index.html` as a static page and handles dynamic endpoints only through `api/` functions. Local JSON orders are excluded from GitHub. A Vercel deployment and a local server do not share order records.
