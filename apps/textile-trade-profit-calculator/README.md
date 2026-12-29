# Textile Trade Services — Profit & GST Calculator

A complimentary, **single-task web app** built for **Textile Trade Services** (chemical & textile trade supplies): enter cost, selling price, quantity and discount for each item — see profit per kg, total profit, margin, GST payable and the invoice total, instantly.

- **Live app:** https://textile-trade-profit-calculator.musman4it.workers.dev
- **Built for:** Textile Trade Services — complimentary, free forever
- **Language:** English
- **Stack:** static HTML + CSS + vanilla JavaScript, hosted as Cloudflare Workers static assets
- **Tests:** 10 calculation unit tests (Node) + 46 browser end-to-end checks
- **Step-by-step build guide (Roman Urdu + English):** [guides/textile-trade-profit-calculator.md](https://github.com/musman4it/musman4it/blob/main/guides/textile-trade-profit-calculator.md)

---

## What it does

All prices are entered **excluding GST** ("plus GST"), in **Rs per kg**. Discount is a **trade discount on the selling price, applied before GST**.

For every item:

| Output | Formula |
|---|---|
| Net selling price / kg | Selling price × (1 − Discount % ÷ 100) |
| Profit / kg | Net selling price − Cost per kg |
| Total profit (ex-GST) | Profit per kg × Quantity = Net sales − Total cost |
| Margin % | Total profit ÷ Net sales × 100 |
| Markup % | Total profit ÷ Total cost × 100 |
| GST on sales | Net sales × GST % |
| Input GST | Total cost × GST % |
| GST payable | GST on sales − Input GST *(negative = input-tax credit)* |
| Invoice total | Net sales + GST on sales |

**GST is not profit.** The customer pays the invoice total, but the GST portion belongs to the government after adjusting input GST. What stays with the shop is the total profit (ex-GST).

### Sample data (preloaded in the app, 18% GST)

| Item | Cost / kg | Sell / kg | Qty | Discount | Net sell / kg | Profit / kg | Total profit | Margin | Invoice total |
|---|---|---|---|---|---|---|---|---|---|
| Urea Babar Sher | 95 | 100 | 1,000 kg | 2% | Rs 98.00 | Rs 3.00 | Rs 3,000.00 | 3.06% | Rs 115,640.00 |
| Soda Ash | 100 | 107 | 1,000 kg | 2% | Rs 104.86 | Rs 4.86 | Rs 4,860.00 | 4.63% | Rs 123,734.80 |
| Soda BC | 102 | 110 | 1,000 kg | 2% | Rs 107.80 | Rs 5.80 | Rs 5,800.00 | 5.38% | Rs 127,204.00 |
| **Totals** | **Rs 297,000 cost** | **Rs 317,000 gross** | **3,000 kg** | **Rs 6,340 disc.** | — | — | **Rs 13,660.00** | **4.40%** | **Rs 366,578.80** |

At 18% GST:

- Net sales (ex-GST): **Rs 310,660.00**
- GST on sales: **Rs 55,918.80**; input GST: **Rs 53,460.00** → **GST payable: Rs 2,458.80**
- Invoice total (incl. GST): **Rs 366,578.80**
- Cash check: invoice Rs 366,578.80 − purchases incl. GST Rs 350,460.00 = Rs 16,118.80 = **profit Rs 13,660.00 + GST payable Rs 2,458.80**

---

## Features

- Three sample items preloaded (Urea Babar Sher, Soda Ash, Soda BC) with GST default **18%** — editable.
- Live recalculation on every keystroke: per-item profit, margin, invoice total, and four summary cards (Total Profit, Net Sales, GST Payable, Invoice Total).
- Add items, edit every field, remove items (with confirmation), and **Reset to sample**.
- Negative profit is shown in red and the profit card switches to **Total Loss**.
- Negative GST payable is explained as an **input-tax credit**.
- Saves entries in the browser (`localStorage`) — data stays on the device, nothing is uploaded.
- **Copy summary** (WhatsApp-ready text), **Download CSV** (item-by-item working), **Print / Save PDF** (A4 landscape print sheet).
- Fully responsive: on phones the items table turns into stacked cards; verified from 320 px to 1440 px with no horizontal page overflow.
- Input clamping: discount 0–100%, GST 0–100%, cost/sell/qty never negative.
- "How the numbers are worked out" section inside the app with formulas and assumptions.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure + UI logic (state, events, CSV, copy, print) |
| `styles.css` | Design, responsive card layout, print stylesheet |
| `calc.js` | Pure calculation + formatting helpers (browser + Node tests) |
| `test/calc.test.mjs` | 10 unit tests (`node --test`) |
| `wrangler.jsonc` | Cloudflare Workers static-assets config |
| `.assetsignore` | Keeps tests/README/dev files off the website |

## Run locally

No build step. Open `index.html` directly in a browser, or serve the folder:

```bash
npx serve .
# then open http://localhost:3000
```

## Run tests

```bash
node --test test/calc.test.mjs
# 10 tests: sample rows, totals, loss case, clamping, string/blank inputs,
# empty list, 0% GST, formatters
```

## Deploy to Cloudflare

```bash
npx wrangler deploy
# -> https://textile-trade-profit-calculator.musman4it.workers.dev
```

## Assumptions & limits

- All cost and selling prices exclude GST ("plus GST"), in Rs per kg.
- Discount is a trade discount on the selling price, applied before GST.
- GST rate defaults to **18%** (Pakistan standard rate) and is editable — change it if your invoice rate differs.
- Input GST is assumed fully adjustable against output GST in the same period; confirm rates and rules with your tax consultant.
- Calculations use full precision internally and display 2 decimals.
- This is a calculator, **not tax advice**.

---

Built with ❤️ by [Muhammad Usman](https://github.com/musman4it) · musman4it@gmail.com · free forever
