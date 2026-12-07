# JINN — Storefront

Premium menswear store built to the **JINN Brand Guidelines V3**.
The shop is React (Vite + TypeScript). Products, orders, checkout and customer accounts run on WordPress + WooCommerce.

## Running locally (XAMPP)

| What | URL |
|---|---|
| Shop (React) | http://localhost:5173 |
| WordPress admin | http://localhost/jinn/wp/wp-admin/ (login in `wp-admin-login.local.txt`) |
| Checkout / account | http://localhost/jinn/wp/checkout/ · /my-account/ |

Start the shop:

```bash
cd frontend
npm install
npm run dev
```

Apache and MySQL must be running in XAMPP. The database is `jinn_wp` (MySQL user root, no password), and tables use the prefix `jinn_`.

## How it fits together

```
React shop (5173)  ──GET /wp-json/wc/store/v1/products──▶  WooCommerce
      │ bag "Checkout" / "Buy it now"
      └──▶ /wp/?jinn_cart=ID:QTY:SIZE,…  → fills Woo cart → /checkout (JINN theme)
                                            → order placed → "Back to JINN" (?order=complete empties the bag)
```

## Folders

```
jinn/
├─ frontend/                 React shop
│  ├─ public/images/         Concept photos from the brand guide
│  └─ src/
│     ├─ components/        Logo (master wordmark as SVG), Chrome (header, footer, bag, cards), Icons
│     ├─ pages/             Home, Shop, Product, Black Edition, Lookbook, About
│     ├─ lib/wp.ts          WooCommerce client, delivery settings
│     └─ styles/global.css  Brand tokens + all styling
├─ wordpress/                Source for the WordPress side (copied into wp/)
│  ├─ jinn-headless/        Plugin: CORS, JINN product fields, bag→checkout, sizes on orders, newsletter, "Rs." symbol
│  ├─ jinn-theme/           Theme: branded cart / checkout / account; sends other pages to the shop
│  └─ setup/jinn-setup.php  One-time installer (already run; kept for reinstalling)
└─ wp/                       The WordPress install (not tracked)
```

After editing `wordpress/`, copy it into the install:

```powershell
Copy-Item -Recurse -Force C:\xampp\htdocs\jinn\wordpress\jinn-headless\* C:\xampp\htdocs\jinn\wp\wp-content\plugins\jinn-headless\
Copy-Item -Recurse -Force C:\xampp\htdocs\jinn\wordpress\jinn-theme\* C:\xampp\htdocs\jinn\wp\wp-content\themes\jinn\
```

## Store settings (WooCommerce)

- Currency PKR, shown as "Rs." with no decimals.
- Delivery: Pakistan only. Standard Rs. 250; free over Rs. 10,000. These are also in `frontend/src/lib/wp.ts` (`DELIVERY`) for the bag's delivery meter, so change both together.
- Payment: cash on delivery.
- Checkout: guest checkout on, company field removed, phone required, postcode optional.
- Black Edition = any product in the `black-edition` category. Add JINN fields (style no., colour, tagline, details, edition run) on the product edit screen.
- Newsletter sign-ups: Settings → JINN.

## Adding products

WooCommerce → Products → Add new:
1. Set the name, price and short description, plus a product image and gallery.
2. Pick categories: `Tees`, `Hoodies` or `Sets`, plus `Core Collection` or `Black Edition`.
3. Under Product data → Attributes, add a custom attribute **Size** with the values `S | M | L | XL | XXL`.
4. Fill in the JINN fields in the General tab.

The shop picks up the product on its next load.

## Brand rules applied

- Colours: `#FAFAF8` white, `#0A0A0A` obsidian, `#BEC2C8` silver (only for details, never long text).
- Type: Grenze Gotisch (gothic blackletter) for headings at the owner's request, in place of the guide's EB Garamond. Lato for everything else. Web sizes follow p.21.
- Logo: the real wordmark as SVG, never typed in a font, 160 px minimum width, with clear space around it.
- Black Edition page: 80% black / 15% white / 5% silver, no bright colours.
- Text on photos always sits on a solid plate (p.11).

## Deploying the shop on Vercel

Import the repo in Vercel with Root Directory `frontend` and preset Vite (Vercel picks both by itself). `frontend/vercel.json` sends every page address to the React app, so refreshing a page such as `/shop` works.

- Without `VITE_WP_URL`, the shop runs on the built-in catalogue in `frontend/src/lib/catalog.ts`, and checkout is switched off.
- To turn on real products and checkout, follow [deploy/HOSTING.md](deploy/HOSTING.md). It uses the ready-made `deploy/jinn-headless.zip` and `deploy/jinn-theme.zip`, plus the one-click **Settings → JINN → Set up store** button.
- After changing `wordpress/`, rebuild the zips. The theme's folder inside its zip must be named `jinn`.

## Before launch

- Replace the concept photos with real product photography (guide p.29).
- Confirm prices, delivery fee, free-delivery threshold and the 14-day returns policy. These are placeholders.
- Replace the placeholder contact details (email, phone/WhatsApp, city, hours) in `frontend/src/lib/contact.ts`. They show on the Contact page, in the footer, in the mobile menu and on the WhatsApp chat button.
- Read the Delivery, Returns, Privacy and Terms pages in `frontend/src/pages/Policies.tsx`. They are starting templates: confirm the refund methods, who pays return delivery and the "last updated" date, ideally with a lawyer.
- Set up real email sending (an SMTP plugin) so order emails reach customers.
- Build the shop with `npm run build` (output in `frontend/dist`). Set `VITE_WP_URL` to the live WordPress URL and set the storefront URL under Settings → JINN.
- When the shop moves to its own domain, set `VITE_SITE_URL` (for example `https://jinn.pk`) in Vercel so the share previews on WhatsApp, Instagram and Facebook link to it. Until then they use the Vercel address.
