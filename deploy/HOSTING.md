# Putting the JINN WordPress store online

The shop customers see runs on Vercel (https://jinn-rho.vercel.app). WordPress + WooCommerce run behind it and handle products, checkout, orders and logins. This guide puts that WordPress online so checkout and login work on the live site.

You need two files from this folder:

- `jinn-headless.zip`: the JINN plugin, which connects WordPress to the Vercel shop
- `jinn-theme.zip`: the JINN look for the cart, checkout and account pages

## 1. Get hosting with WordPress

Any web host with **one-click WordPress**, **PHP 8.1 or newer** and **free SSL (https)** will do, for example Hostinger or Namecheap.

- Use a **paid** plan. Free hosts block requests from other websites, so the Vercel shop could not load products from them.
- **https is required.** The Vercel shop is https, and browsers block it from talking to an http site.
- A subdomain works well, for example `store.yourdomain.com`.

In the host's control panel, install WordPress with its one-click installer and turn on SSL. Write down the admin username and password you choose.

## 2. Install WooCommerce

1. Open `https://YOUR-WORDPRESS/wp-admin` and log in.
2. Go to **Plugins → Add New Plugin**, search for **WooCommerce**, then click **Install Now** and **Activate**.
3. If WooCommerce shows a setup wizard, skip it. Step 5 sets everything up.

## 3. Upload the JINN plugin

**Plugins → Add New Plugin → Upload Plugin.** Choose `jinn-headless.zip`, then click **Install Now** and **Activate Plugin**.

## 4. Upload the JINN theme

**Appearance → Themes → Add New Theme → Upload Theme.** Choose `jinn-theme.zip`, then click **Install Now** and **Activate**.

## 5. Connect it to the Vercel shop and set up the store

Go to **Settings → JINN**.

1. In **React storefront URL**, enter `https://jinn-rho.vercel.app` and click **Save Changes**.
2. Click **Set up store** and wait up to a minute. You should see "Store set up" and "7 products created or updated".

This sets Pakistani rupees, cash on delivery, Pakistan delivery (Rs. 250, free over Rs. 10,000), guest checkout, the cart and checkout pages, and adds the 7 JINN products with photos. If the page times out, click **Set up store** again. It is safe to repeat.

To check it worked, open `https://YOUR-WORDPRESS/wp-json/wc/store/v1/products`. You should see text listing the products.

## 6. Point Vercel at it

1. In Vercel, open the **jinn** project and go to **Settings → Environment Variables**.
2. Add **Key** `VITE_WP_URL` with **Value** `https://YOUR-WORDPRESS`. Use https and no `/` at the end. Then click **Save**.
3. Go to **Deployments**, open the ⋯ menu on the latest deployment and click **Redeploy**. Vercel only reads the address while it builds.

## 7. Test an order

On https://jinn-rho.vercel.app:

1. Pick a size and add an item to the bag.
2. Click **Checkout** and place a cash-on-delivery order.
3. Click **Back to JINN**. The bag should empty.

Then check that the order appears in WordPress under **WooCommerce → Orders**.

The account icon on the Vercel shop now opens `https://YOUR-WORDPRESS/my-account/`, where customers log in. You, as admin, log in at `https://YOUR-WORDPRESS/wp-admin`.

## After going live

- **Order emails:** install **WP Mail SMTP** and connect a mailbox. Many hosts don't deliver WordPress emails reliably otherwise.
- **Contact form:** messages from the shop's Contact page appear under **Settings → JINN → Messages**. Each one is also emailed to the address in **Settings → General → Administration Email Address**.
- **Prices and stock:** edit them in **Products**. Changes show on the Vercel shop without a redeploy.
- **Caching plugins** such as LiteSpeed Cache: keep cart, checkout, my-account and `/wp-json/` out of the cache. Most do this for WooCommerce by default.
- **Your own domain on Vercel:** if you add one, also add it under **Settings → JINN → Extra allowed origins**, for example `https://jinn.pk, https://www.jinn.pk`.

## If something doesn't work

| What you see | Fix |
| --- | --- |
| The Vercel shop still shows the built-in products and Checkout is greyed out | `VITE_WP_URL` is missing or Vercel wasn't redeployed after adding it (step 6). |
| Checkout opens with an empty cart | First check that **Settings → JINN** has exactly `https://jinn-rho.vercel.app`. If it doesn't match, the shop can't read the WordPress products and falls back to its built-in ones. If it matches, the host's page cache is storing the checkout, so exclude cart and checkout from caching. |
| "WooCommerce must be installed and active" | Do step 2 before step 3. |
