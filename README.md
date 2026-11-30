# Voltix: HTML E-commerce Store

A complete electronics store built with plain HTML, CSS and JavaScript. It needs no server, no build step and no frameworks. You can open `index.html` directly in a browser, or upload the folder to any static host such as Netlify, Vercel, GitHub Pages, Cloudflare Pages or regular web hosting.

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Hero, trust strip, categories and brands, trending carousel, flash sale with live countdown, best sellers, "why shop with us", latest arrivals, newsletter, reviews |
| Shop | `shop.html` | Filters for category, brand, price slider, availability and on-sale; sorting; grid/list view; Load more; search (`?q=`). Filters are saved in the URL, so filtered views can be shared |
| Product | `product.html?id=…` | Gallery with hover zoom, colour and storage variants (price and image update live), quantity, add to cart, Buy now, Description/Specifications/Reviews tabs with a review form, related products, sticky add-to-cart bar |
| Cart | `cart.html` | Quantity changes, remove with undo, free-delivery progress bar, coupon codes, totals, cross-sells |
| Checkout | `checkout.html` | Contact and address form, delivery methods, card/PayPal/cash payment options, validation (including a card-number checksum), order summary, confirmation page |
| Account | `account.html` | Register, sign in and sign out; dashboard; order history and order details; saved address; account details |
| Wishlist | `wishlist.html` | Saved products, with an "Add all to cart" button |
| 404 | `404.html` | Not-found page with search |

**On every page:** sticky header, Categories mega menu, live search suggestions, mini-cart drawer, quick view, toast notifications, mobile menu, responsive layouts for desktop, tablet and mobile, and scroll animations that respect the reduced-motion setting.

## Managing products

Everything is generated from **`assets/js/data.js`**. Nothing is hard-coded in the HTML. To manage the catalogue:

- **Add a product:** copy an existing entry, give it a new unique `id`, and edit the fields.
- **Sale price:** set `sale`. The discount badge, deals filter and flash-sale banner update automatically.
- **Stock:** set `stock`. Use `0` for sold out; values up to 5 show "Only X left".
- **Variants:** `colors` for colour swatches; `options` for storage or size, with an optional price difference (`add`).
- **Featured / new:** `featured: true` puts a product in the hero and Trending. A `date` within the last 30 days shows a "New" badge.
- **Real photos:** add `image: "assets/img/my-product.webp"` to a product. It then replaces that product's drawn illustration everywhere.
- **Store settings** (shipping prices, free-delivery threshold, coupon codes, announcement messages, flash-sale end date, contact details): edit `store` at the top of `data.js`.

Test coupon codes: `VOLT10` (10% off), `WELCOME20` ($20 off orders over $150), `FREESHIP`.

## Important: what is demo-only

This is a front-end store. The cart, wishlist, reviews, accounts and orders are saved in each visitor's **own browser** (localStorage). That means:

- **Payments are not processed.** The checkout says so on screen. To take real money, connect one of:
  - **Stripe Payment Links / Stripe Checkout:** send the cart to Stripe from the `checkout()` submit handler in `assets/js/pages.js`.
  - **Snipcart** or **Shopify Buy Button:** these add a hosted cart and checkout to static sites.
  - **PayPal JavaScript SDK:** render PayPal buttons in the PayPal payment option.
- **Orders and accounts are not shared.** The store owner can't see them, and customers can't sign in on another device. For that you need a backend: Firebase/Supabase, your own API, or the WordPress/WooCommerce theme included in `../voltix/`.
- **Newsletter sign-ups** are saved locally. Point the form at Mailchimp, Klaviyo or ConvertKit instead (see `VX.initNewsletter` in `core.js`).
- **Sample reviews** in `data.js` are placeholder content. Replace them with real customer reviews before launch.

## File map

```
html-store/
├── index.html  shop.html  product.html  cart.html  checkout.html  account.html  wishlist.html  404.html
└── assets/
    ├── css/style.css   design system and all page styles
    └── js/
        ├── data.js     catalogue + store settings (edit this)
        ├── art.js      vector product illustrations (recolour per variant)
        ├── core.js     cart, wishlist, header/footer, cards, search, quick view, drawers
        └── pages.js    page logic for home, shop, product, cart, checkout, account, wishlist
```
