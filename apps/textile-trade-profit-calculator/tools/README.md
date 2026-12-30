# Pro activation tools (developer / seller only)

This folder is **never deployed** to the website. `.assetsignore` excludes `/tools`, so
Cloudflare Workers static assets will not serve anything here.

The generator scripts and this guide are public-safe. The **private signing key** and
**sales ledger** are **never committed** to the repository: `tools/.gitignore` excludes them,
and they must stay only on the seller's machine and offline backup. Do not send private
files to buyers.

## Files

| File | Keep private? | Purpose |
|---|---|---|
| `pro-signing-key.json` | **YES — secret** | ECDSA P-256 private key used to sign activation codes. Not included in this repo. Back it up offline (e.g. encrypted archive / password manager attachment). Losing it means you cannot issue more codes without replacing the public key in `index.html` (which invalidates codes already sold). |
| `licenses.json` | Private ledger | Every code issued by `keygen.mjs` with customer name, order ID, issue date and code. Created locally on first issue; not included in this repo. |
| `gen-keys.mjs` | No | One-time key generator. **Already run for the live app. Do not run again** unless you intentionally want a new key pair and accept invalidating all existing codes. |
| `keygen.mjs` | No | Issues a signed activation code after payment. |

The matching **public** key is embedded in `index.html` as `PRO_PUBLIC_KEY`. Buyers' browsers use it to verify codes offline. The private key never leaves the seller's machine / offline backup.

## Issue a code after receiving payment

From the app folder (`textile-trade-profit-calculator`):

```bash
node tools/keygen.mjs "Customer Name" "ORDER-ID"
```

- `"Customer Name"` — buyer or shop name (appears in the payload and in the app's welcome toast).
- `"ORDER-ID"` — optional; use your own order/reference ID. If omitted, a reference like `USM-20261230-A1B2` is generated.
- The command prints the full activation code (`PRO1.…`) and adds a record to `tools/licenses.json`.

Send the buyer **one line**: the whole `PRO1.…` code (email/WhatsApp). They paste it in the app under **Save & Revise Invoices → Activation Code → Unlock Pro**. Keep the ledger record for your accounts.

## Price / contact shown in the app

The Pro screen displays **“Small one-time fee”** and the email **musman4it@gmail.com** with an **Email to order** button. The exact price/WhatsApp can be added to the `pro-order` block in `index.html` later (and the README), without changing how codes work.

## Security rules

- Never deploy, upload, paste into chat/website, or commit `tools/pro-signing-key.json` or `tools/licenses.json`. Both are gitignored; verify with `git status` before every commit.
- Upon deployment, verify `https://textile-trade-profit-calculator.musman4it.workers.dev/tools/pro-signing-key.json` and `/tools/keygen.mjs` return **404**.
- If the private key is ever exposed, generate a new key pair (`gen-keys.mjs --force` only after backing up/retiring the old one), replace `PRO_PUBLIC_KEY` in `index.html`, and reissue codes to affected buyers. (All previous codes stop working.)
- Offline activation has no server and no device binding: one code can technically be re-entered on more than one browser, and a technical user can alter the static page. This is an accepted trade-off for a zero-server, no-account tool. Sell on trust / one code per order.

## Quick verification

```bash
node tools/keygen.mjs "Test Customer" "TEST-002"
# Copy the printed PRO1... code into the app's Pro modal on the live site.
# Pro should unlock and show "Pro unlocked for Test Customer."
```
