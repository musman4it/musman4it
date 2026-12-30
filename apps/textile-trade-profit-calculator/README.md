# TTS — Profit & GST Calculator (Universal Blank Form)

**TTS** is a free, **universal blank-form web app** for any trader, shop or small business: fill in your own items, enter per-unit rates with quantity, see GST and Net amounts calculate automatically, add warehouse / delivery / off-loading expenses to see your real profit, and print a clean **Sales Tax Invoice** with both parties' details.

The calculator and normal invoice printing are **free forever**. An optional one-time **Pro** unlock adds saving final invoices, reopening them to fix a wrong sale price or discount, and regenerating the customer's invoice as **Revised** with the same invoice number.

- **Live app:** https://textile-trade-profit-calculator.musman4it.workers.dev
- **For:** anyone — universal form, free forever, no sign-up, no upload
- **Optional Pro:** save / reopen / revise invoices — one-time purchase, offline activation code (email `musman4it@gmail.com`)
- **Language:** English
- **Stack:** static HTML + CSS + vanilla JavaScript, hosted as Cloudflare Workers static assets
- **Tests:** 16 calculation unit tests (Node) + 380 browser end-to-end checks (240 core/free + 140 Pro; Chrome DevTools Protocol, run locally and live)
- **Privacy:** everything stays in your browser (`localStorage`); nothing is sent anywhere — no account, no server, no payment gateway

---

## What it does

The form **starts empty** (5 blank rows labelled **Item A, Item B, Item C, Item D, Item E** — generic placeholders, no specific products and **no fixed company name**). Your own party details are entered when you print and are saved only on your device.

### Form columns (in order)

| # | Column | Entry | Notes |
|---|---|---|---|
| 1 | Sr. No. | auto | 1, 2, 3 … renumbered on delete |
| 2 | Item Name | you type | free text; placeholder Item A, Item B … |
| 3 | Qty | you type | quantity (kg, bags, pcs …); **blank counts as 1** |
| 4 | Cost Price / Unit | you type | purchase rate per unit in Rs, **excluding GST** |
| 5 | Sale Price / Unit | you type | selling rate per unit in Rs, **without GST** |
| 6 | GST Value (GST 18%) | auto | line GST; column title follows the GST rate box (default 18%, editable 0–100) |
| 7 | Discount | you type | `%` mode (default) or flat `Rs` mode — applied to Sale Price × Qty **before GST** |
| 8 | Net | auto | line amount payable including GST |

Every row also has a **×** delete button. **Add Row** adds unlimited items (the form is not limited to 5 — 5 is just the blank starting sheet).

### Formulas (per row)

| Output | Formula |
|---|---|
| Line cost | Cost Price / Unit × Qty |
| Line sale | Sale Price / Unit × Qty |
| Discount amount | `%` mode: Line sale × Discount% ÷ 100 (0–100%) · `Rs` mode: entered Rs (clamped 0 … Line sale) |
| Net Sale (ex-GST) | Line sale − Discount |
| GST Value (output) | Net Sale × GST% |
| **Net** (invoice line) | Net Sale + GST Value |
| Input GST | Line cost × GST% |
| Line profit | Net Sale − Line cost |

### Additional expenses (whole bill)

| Expense | Effect |
|---|---|
| Warehouse Expense | added to total cost → **reduces profit only** |
| Delivery Expense | added to total cost → **reduces profit only** |
| Off-loading Expense | added to total cost → **reduces profit only** |

- **Total cost** = Σ Line cost + Total Expenses
- **Total Profit (ex-GST)** = Net Sale − Total cost
- **Margin %** = Profit ÷ Net Sale × 100
- **Markup %** = Profit ÷ Total cost × 100
- **GST payable (net)** = Output GST − Input GST (negative = input-tax credit)
- **Net Invoice Total** = Net Sale + Output GST
- Cash check: Net Invoice Total − (Total cost + Input GST) = Profit + GST payable

> Additional expenses in this simplified tool are entered as plain Rs totals **with no GST assumed** on them, so they do not change Output GST, Input GST or the invoice total. If you pay GST on a delivery bill, enter the amount excluding GST here and handle that input GST separately with your tax consultant.

### Worked example (per-unit rates × 1,000 qty, 18% GST, discount 2%)

| Item | Cost / Unit | Sale / Unit | Qty | Cost total | Sale total | Discount | GST value | Net |
|---|---|---|---|---|---|---|---|---|
| Item A | 95 | 100 | 1,000 | 95,000 | 100,000 | 2,000 | 17,640.00 | 115,640.00 |
| Item B | 100 | 107 | 1,000 | 100,000 | 107,000 | 2,140 | 18,874.80 | 123,734.80 |
| Item C | 102 | 110 | 1,000 | 102,000 | 110,000 | 2,200 | 19,404.00 | 127,204.00 |
| **Totals** | — | — | **3,000** | **297,000** | **317,000** | **6,340** | **55,918.80** | **366,578.80** |

- Net Sale (ex-GST): **310,660.00** · Input GST: **53,460.00** → GST payable: **2,458.80**
- Profit before expenses: **13,660.00**
- Add warehouse 5,000 + delivery 3,000 + off-loading 1,000 = **9,000** → Total cost **306,000** → **Profit 4,660.00** (Margin 1.50%, Markup 1.52%). GST payable and invoice total stay **2,458.80** and **366,578.80**.

---

## Printing (Sales Tax Invoice only)

Clicking **Print / Save PDF** (blocked with a message if no item is filled):

1. Asks for invoice details — **Invoice No.** and **Invoice Date** — plus **both parties' details**: Seller (*Party Who Made*) and Buyer (*Party For Whom*), each with **Party Name** (required), **NTN Number**, **STN**, **Address**, **Contact Number**. The invoice number is optional for a normal free print; the date defaults to today if left blank.
2. The printed document is **always a clean Sales Tax Invoice** — no cost price, no profit, no expenses, no internal note. Columns: **Sr. No. | Item Name | Qty | Rate (Per Unit) | Amount | Discount | GST 18% | Net**, then totals, summary lines (Total Sale ex-GST, Discount, Net Sale ex-GST, GST @ rate, Net Invoice Total), **Amount in Words** (Pakistani/Indian grouping: lakh, crore, paisa), and both signature lines.
3. Only filled rows are printed (renumbered from 1, with blank item name shown as Item A, Item B …). Print is A4 portrait; on screen the invoice is hidden.
4. Party details are saved on the device and prefilled next time — but every print asks again, so you can change them per customer.

The **profit summary and additional expenses stay on the calculator screen only** — they are never part of the printout.

---

## Pro — Save & Revise Invoices (optional, one-time)

Saving/revising invoices is the only paid capability. **Normal calculation and normal invoice printing stay free forever.**

### What Pro adds

- **Save final invoice** — stores the current form (all items, qty, cost price, sale price, per-line discount, GST rate, discount mode, additional expenses, both parties) together with your **Invoice No.**, **Invoice Date** and revision number, in this browser only (`localStorage` key `tts-pro-invoices-v1`).
- **Saved Invoices list** — newest first; shows invoice no., revision badge, buyer, invoice date, item count, updated time and Net Invoice Total. Open & Edit, reload the saved copy, delete (with confirmation), or start a new invoice without touching saved copies. If the active invoice has unsaved edits, opening a saved invoice asks before discarding them.
- **Reopen & fix** — open a saved invoice, correct a wrong sale price, quantity, discount, item, party detail or expense, then print again.
- **Regenerate as Revised** — printing an edited saved invoice automatically saves the revision and prints **the same Invoice No.** with a **REVISED · REV 2** badge (then REV 3, REV 4 …) and the subtitle “Computer-generated revised invoice (Rev 2)”. Printing again without changes keeps the same revision. An invoice saved as Revised without printing shows the updated revision in the list and bar.
- **Clean revised invoice** — still only the Sales Tax Invoice; cost price, expenses, input GST and profit are never printed.

### How revision works

| Action | Result |
|---|---|
| Save a new invoice (Save Invoice → enter invoice no. + date + parties → Save Final Invoice) | Saved as **Rev 1**; bar switches to `EDITING`; invoice no. is suggested automatically (`INV-0001`, `INV-0002`, …) and editable |
| Open & Edit from Saved Invoices | Form, GST rate, discount type, expenses and both parties are restored; saved copy is kept until you print/save a change. If the current invoice has unsaved edits, a confirmation asks before discarding them. |
| Fix the sale price or discount while editing, then click **Print / Save PDF** | Saved copy becomes **Rev N+1** and the printed invoice is marked **REVISED · REV N+1** with the same invoice no. |
| Fix values, then click **Save Invoice** → **Save Revision** | Saved copy becomes **Rev N+1** without printing yet; printing afterwards outputs that revision |
| Print/Save with no changes | Revision does not increase; prints the current revision |
| Start New Invoice | Clears active invoice no./date so a new invoice no. is suggested; saved copies are unchanged |
| Duplicate invoice no. | Blocked when saving with a clear error (open the existing invoice to revise it instead) |

### Unlock (offline signed activation code — no payment gateway, no server)

1. On the Pro screen, the buyer emails **musman4it@gmail.com** to order. The screen says **“Small one-time fee”** and includes an **Email to order** button (the exact price/WhatsApp can be added later).
2. After payment, the seller issues one activation code with `tools/keygen.mjs` (developer-only tool, **never deployed** — see below).
3. The buyer pastes the code under **Save & Revise Invoices → Activation Code → Unlock Pro**. The code is verified **in the browser** with ECDSA P-256 (Web Crypto API) against a public key embedded in the app. If valid, Pro unlocks and the code is stored in `localStorage` (`tts-pro-license-v1`) and re-verified on every visit.
4. No network request is made; activation works offline once the app is loaded. Codes are compact `PRO1.<payload>.<signature>` strings issued for a buyer name/order ID.

Free users can still use the calculator and print; clicking Save Invoice or Saved Invoices opens the Pro information/unlock dialog.

> **Offline licensing limit:** because there is no server, a code is checked by the browser and is not tied to a device or account. It works offline and can be re-entered after clearing browser data or on another browser if the buyer keeps the code. Clearing site data removes saved invoices and the stored licence; keep the activation code email. A static client-side lock cannot stop a determined developer from modifying the page, which is an accepted trade-off for zero-server offline Pro.

### Seller: issuing activation codes (developer machine only)

The public repo includes the key generator scripts in `tools/`, but **not** the private signing key or sales ledger. `tools/pro-signing-key.json` and `tools/licenses.json` are gitignored locally and are also **excluded from deployment** by `.assetsignore`. **Never commit, upload, email or publish `tools/pro-signing-key.json` or `tools/licenses.json`.**

- Key pair already generated for the live app (one time): public key is embedded in `index.html`; private key stays locally in `tools/pro-signing-key.json` (never in this repo). **Back it up offline.** Re-running `gen-keys.mjs` creates a new key and invalidates all previously sold codes.
- Issue a code after receiving payment:

  ```bash
  node tools/keygen.mjs "Customer Name" "ORDER-ID"
  # prints the PRO1... activation code and appends it to tools/licenses.json
  ```

- Send the whole code to the buyer. Keep `tools/licenses.json` as your sales ledger.

---

## Features

- Starts **blank** — 5 empty rows with generic **Item A … Item E** placeholders, no preloaded products, no fixed company branding.
- Qty column + **per-unit** Cost Price and Sale Price; line totals, GST and Net computed in the background as you type (blank Qty = 1).
- GST rate editable (default **18%**), column title updates live (`GST 18%`, `GST 17%`, `GST 0%` …).
- Discount type toggle: **%** (default) or **Rs**; both applied to Sale Price × Qty before GST.
- Add unlimited rows, delete any row with confirmation (at least one blank row always remains), Clear All resets items + expenses to blank (with confirmation when anything is filled).
- Additional expenses panel: Warehouse, Delivery, Off-loading + auto total; reduces profit, turns the profit card into **Total Loss** (red) when expenses exceed margin, never changes GST or invoice total.
- Four summary cards: Total Profit / Loss (ex-GST, with margin & markup; notes "After expenses …" when expenses exist), Net Sale (ex-GST), GST Payable (net — shown as input-tax credit when negative), Net Invoice Total.
- Input clamping: discount 0–100% (or 0…line sale in Rs mode), GST 0–100%, qty/cost/sale/expenses never negative; junk text cleared on blur.
- Saves the working form to `localStorage` (key `tts-profit-gst-calculator-v2`): items (incl. qty), GST rate, discount mode, expenses, both parties' details, invoice no. and date.
- Optional Pro saves completed invoices separately (`tts-pro-invoices-v1`) with revision history (current revision + updated time), gated by an offline activation code (`tts-pro-license-v1`). Free printing is unchanged.
- Fully responsive: table turns into stacked cards under 980 px; Pro bar, saved list, Pro activation and revised invoice verified 320 px → 1440 px with no horizontal page overflow.
- Accessible: labels on every input, dialog role + Escape/backdrop close, focus rings, toast announcements.
- HTML-escaped output — item names and party details are safe against injection.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure + UI logic (state, events, modals, invoice builder, persistence, Pro save/revise, offline licence verification) |
| `styles.css` | Design, responsive card layout, modals, Pro bar/saved list, print stylesheet (A4 clean invoice + Revised badge) |
| `calc.js` | Pure calculation + formatting helpers (browser + Node tests) |
| `test/calc.test.mjs` | 16 unit tests (`node --test`) |
| `wrangler.jsonc` | Cloudflare Workers static-assets config |
| `.assetsignore` | Keeps tests, README, dev files and `tools/` off the live website |
| `tools/gen-keys.mjs` | Developer-only ECDSA P-256 key generator — already run; do not re-run |
| `tools/keygen.mjs` | Developer-only activation code issuer after payment |
| `tools/pro-signing-key.json` | **SECRET** private signing key — kept locally/offline only; gitignored, never committed or deployed; back up offline |
| `tools/licenses.json` | Private sales ledger created locally on first issue — gitignored, never committed or deployed |
| `tools/README.md` | Seller guide for issuing and tracking activation codes |

## Run locally

No build step. Open `index.html` directly in a modern browser, or serve the folder:

```bash
npx serve .
# then open http://localhost:3000
```

The Pro activation check uses the Web Crypto API, which needs a secure context (`https://` or `localhost`). The live Cloudflare site and `localhost` both qualify.

## Run tests

```bash
node --test test/calc.test.mjs
# 16 tests: blank item, single line, 3-line totals, qty/per-unit (blank qty = 1,
# decimal qty, zero qty), qty totals, additional expenses, loss case, Rs-mode
# discount, clamping, strings/junk, empty list, 0% GST, formatters, amount in words
```

Browser checks (Chrome DevTools Protocol harness, run locally and against the live URL):

- **Core / free E2E: 240 checks** — empty start, qty/per-unit math, expenses, discount modes, responsive cards, print modal, clean Sales Tax Invoice, no cost/profit/expense leak, print meta, etc.
- **Pro E2E: 140 checks** — locked state + Pro modal copy, invalid code rejected, valid ECDSA code unlocks, Save Final Invoice, reload persistence, Saved Invoices list, Open & Edit, unsaved-edit discard prompt when reloading, no-op save keeps revision, fix wrong sale price → print **REVISED · REV 2** with same invoice no., fix discount → Rev 3, reprint keeps revision, Start New Invoice → INV-0002, duplicate invoice no. blocked, delete/empty state, tampered licence rejected on reload, no cost/profit leak on revised invoice.
- **Screenshot / responsive audit:** 17 widths (320 → 1440) across base Pro bar, Pro upsell modal, saved list modal and Pro print modal — no page or modal horizontal overflow; revised A4 print preview reviewed.

## Deploy to Cloudflare

```bash
npx wrangler deploy
# -> https://textile-trade-profit-calculator.musman4it.workers.dev
```

Before/after deploying, confirm `tools/` is **not** publicly reachable (`.assetsignore` excludes `/tools`): `https://textile-trade-profit-calculator.musman4it.workers.dev/tools/pro-signing-key.json` and `/tools/keygen.mjs` must return 404. Also `/README.md`, `/test/calc.test.mjs` and `/wrangler.jsonc` must return 404.

## Assumptions & limits

- Cost Price and Sale Price are **per-unit rates** (Rs) excluding GST ("plus GST"); line value = rate × Qty. Blank Qty counts as 1. There is no separate unit-of-measure field.
- Discount is applied to Line sale **before** GST. In Rs mode the discount is a total Rs amount for that line.
- GST rate defaults to **18%** (Pakistan standard rate) and is editable — change it if your invoice rate differs.
- Input GST assumes the purchase is a taxable supply and is fully adjustable against output GST in the same period.
- Additional expenses (warehouse, delivery, off-loading) are plain Rs amounts with no GST assumed and affect **profit only**.
- Calculations use full precision internally and display 2 decimals (Qty up to 3 decimals).
- Saved invoices and the Pro licence live in browser `localStorage` on that browser/device only — nothing syncs across devices or is backed up. Clearing browser data deletes them; keep the activation code to re-unlock.
- Offline activation is verified in the browser with a public key: no server, no payment gateway, no device binding. It can be re-entered on another browser if the buyer has the code; client-side gating is not tamper-proof against a technical user modifying the page.
- Normal calculation and normal Sales Tax Invoice printing are **free forever**. Pro is optional and only adds saving, reopening/editing and revising saved invoices.
- This is a helping calculator, **not tax advice**; confirm rates and rules with your tax consultant.

---

Built by [Muhammad Usman](https://github.com/musman4it) · musman4it@gmail.com · free forever
