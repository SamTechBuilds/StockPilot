# SalesStockPilot — Retail Sales & Inventory (demo)

A portfolio demo by [Sam Tech Builds](https://www.samtechbuilds.com/services/inventory-management-software/) for retail shops and small distributors. **All products, customers and figures are fictional.** Previously named *StockPilot*.

Live demo: https://salesstockpilot.netlify.app/

Built with React, Vite, TypeScript, Tailwind, Recharts, Lucide and React Router. All data lives in browser localStorage (key `stockpilot-v1`, kept from v1 so existing demo data carries over). There's no backend and there are no API keys.

## What's new in v2
- **Counter (POS)**: a product-tile billing screen with search, category chips, SKU/barcode lookup on Enter and the `/` shortcut. The cart caps quantities at available stock and supports a discount in ₹ or %. Payments can be Cash, UPI, Card or Other, and marked paid, part paid or credit. Charging prints an invoice. On phones the cart slides up from the bottom.
- **Reorder planner**: suggestions grouped by supplier, based on the last 30 days of sales. You choose the days of cover and the lead time, and every quantity can be edited. Each supplier gets a printable purchase order, a WhatsApp PO text and **Mark received** (stock in, logged in Stock moves). A slow-movers list shows cash tied up on the shelf.
- **Dashboard**: revenue, gross profit and margin, bills and average bill value, each compared with the previous period (7 or 30 days). Also: amounts to collect, daily revenue and profit, best sellers, category margins, stock on hand at cost and retail, a restock list and unpaid invoices.
- **A retail look**: charcoal, orange and green, product tiles and the Manrope font, bundled with the app. On phones there's a bottom tab bar.
- **Products**: a grid/list toggle, status filters from links, and a CSV export. **Invoices**: an "unpaid" filter and a CSV export.
- **Settings**: JSON backup and restore.

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # typecheck + production build to dist/
    npm test           # typecheck + seed integrity + analytics + backup tests

## User guide
- **Counter / Invoices**: sell from the counter, or use *Quick invoice*. Each sale gets a unique invoice number, deducts stock and logs stock moves. Open an invoice to print it or record more payments.
- **Products**: add, edit, view and delete products. Duplicate SKUs are rejected, and products that appear on invoices can't be deleted. Change stock only through Stock moves or Reorder so the history stays correct.
- **Stock moves**: stock in, stock out and adjustments, each with a date and reason. Negative stock is blocked.
- **Reorder**: review the suggested quantities, send or print the PO, then mark it received.
- **Suppliers / Customers**: add and edit records. A supplier can't be deleted while products are linked to it. Each customer has a sales history.
- **Reports**: six reports with a date filter, CSV export and print.

## Deploy
This is a static Vite build: the build command is `npm run build` and the output directory is `dist`. `public/_redirects` enables SPA routing on Netlify and Cloudflare Pages.
