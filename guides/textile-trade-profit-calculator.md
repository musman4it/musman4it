# Textile Trade Services — Profit & GST Calculator: Zero se Live App tak (Step-by-Step Guide)

**Roman Urdu + English · Beginner-friendly · Free forever**

Assalam-o-Alaikum! Is guide mein hum ek **real, kaam ki cheez** banayenge — ek chhoti si web app jo ek chemical shop **"Textile Trade Services"** ke liye banayi gayi hai. Hum shuru se aakhir tak har step dekhenge: **problem samajhna → formula banana → code likhna → test karna → design karna → deploy karna → GitHub par publish karna.**

> **Update (Dec 2026):** Yeh guide original **v1 build walkthrough** hai. Live app ab ek **universal blank form** hai — apne items, Qty, per-unit rates, discount aur warehouse/delivery/off-loading expenses ke saath, plus clean Sales Tax Invoice printing. Calculator aur normal invoice printing **hamesha free** hain; ek optional one-time **Pro** add-on save / reopen / revise (same invoice number ke saath **Revised**) ki sahulat deta hai. Current features, setup aur tests ke liye [app README](../apps/textile-trade-profit-calculator/README.md) dekhein.

- 🌐 **Live app:** https://textile-trade-profit-calculator.musman4it.workers.dev
- 💻 **Source code:** [`apps/textile-trade-profit-calculator/`](../apps/textile-trade-profit-calculator/)
- 🧮 **App ka README:** [README.md](../apps/textile-trade-profit-calculator/README.md)

> Yeh guide padhne ke liye aapko programming aani zaroori **nahi**. Har cheez simple lafzon mein samjhayi gayi hai. Bas dhyan se padhein aur sath sath apne computer par try karein.

---

## Step 0 — Asli Problem Kya Hai?

### Dukaan wale ki baat

Chemical shop wala (jaise **Textile Trade Services**) roz yeh hisaab karta hai:

- Urea Babar Sher: **cost Rs 95 + GST**, **sell Rs 100 + GST**, qty 1000 kg, discount 2%
- Soda Ash: **cost Rs 100 + GST**, **sell Rs 107 + GST**, qty 1000 kg, discount 2%
- Soda BC: **cost Rs 102 + GST**, **sell Rs 110 + GST**, qty 1000 kg, discount 2%

Dukaan wale ko do sawal pareshan karte hain:

1. **"Mera asli munafa kitna hai?"** — Sell price 100 aur cost 95 hai, tou 5 rupay profit? **Nahi!** 2% discount ke baad sell 98 bana, aur cost ke sath GST bhi compare karna hai. Discount se pehle nahi.
2. **"GST kitna jama karwana hai?"** — Customer se GST liya (output GST), aur khareedari mein GST diya (input GST). Government ko sirf **farq** dena hai. Lekin yeh paisa dukaan ka **profit nahi** hai.

Purane tareeqe (copy par hisaab ya Excel sheet) mein galtiyan hoti hain: discount GST par lag jata hai, ya GST ko profit samajh liya jata hai, ya total invoice galat banta hai.

### Hamara solution (ek line mein)

> **Ek single-page web app jo cost, sell, qty aur discount leti hai aur foran batati hai: har item ka profit, total profit, GST payable aur customer ka invoice total.**

**In English:** A free, single-task calculator that turns purchase cost, selling price, quantity and discount (all excluding GST) into real profit, margin, GST payable and invoice total — instantly, on any phone or computer.

**Ek zaroori rule (tumhara persistent rule):** jo cheez bhi hum banayein ya share karein — wo **hamesha free** rahegi. Kabhi paywall ya resell nahi. Paise sirf traffic, audience, ya apni services se banenge.

---

## Step 1 — Rules Pehle Tay Karein (Code Se Pehle!)

Code likhne se pehle **hisaab ke rules** likhna sab se zaroori step hai. Hum ne yeh rules tay kiye:

1. **Cost aur Sell dono GST ke bina ("plus GST") hain**, Rs per kg.
2. **Discount selling price par lagta hai — GST se pehle.**
3. **GST rate default 18%** hai, lekin user ise badal sakta hai.
4. **Input GST poora adjust ho raha hai** (same period mein output GST ke against).
5. Har item ka **unit "kg"** hai.
6. Yeh calculator **tax advice nahi** hai — apne tax consultant se rate aur rules confirm karein.

> ⚠️ **Transparency note:** User ne GST rate nahi diya tha, is liye hum ne **18% (Pakistan ka standard rate)** default rakha aur app mein saaf likha hai ke yeh editable assumption hai.

### Formulas (yaad karne wale 10 formulas)

| # | Cheez | Formula |
|---|---|---|
| 1 | Net selling price / kg | `Sell × (1 − Discount% ÷ 100)` |
| 2 | Profit / kg | `Net sell − Cost` |
| 3 | Total profit (ex-GST) | `Profit/kg × Qty` = `Net sales − Total cost` |
| 4 | Margin % | `Total profit ÷ Net sales × 100` |
| 5 | Markup % | `Total profit ÷ Total cost × 100` |
| 6 | GST on sales (output) | `Net sales × GST%` |
| 7 | Input GST | `Total cost × GST%` |
| 8 | **GST payable** | `Output GST − Input GST` *(negative ho to input-tax credit)* |
| 9 | **Invoice total** | `Net sales + Output GST` |
| 10 | Cash difference | `Invoice total − Purchase total (incl. GST)` = `Profit + GST payable` |

### Sample Numbers (haath se check karein)

**Urea Babar Sher:** Cost 95, Sell 100, Qty 1000, Discount 2%, GST 18%

- Net sell/kg = `100 × (1 − 0.02)` = **Rs 98.00**
- Profit/kg = `98 − 95` = **Rs 3.00**
- Total profit = `3 × 1000` = **Rs 3,000.00**
- Net sales = `98 × 1000` = **Rs 98,000.00**
- GST on sales = `98,000 × 0.18` = **Rs 17,640.00**
- Input GST = `95,000 × 0.18` = **Rs 17,100.00**
- GST payable = `17,640 − 17,100` = **Rs 540.00**
- Invoice total = `98,000 + 17,640` = **Rs 115,640.00**

**Soda Ash:** Net sell/kg 104.86, Profit/kg 4.86, Total profit **Rs 4,860.00**, GST payable **Rs 874.80**, Invoice **Rs 123,734.80**

**Soda BC:** Net sell/kg 107.80, Profit/kg 5.80, Total profit **Rs 5,800.00**, GST payable **Rs 1,044.00**, Invoice **Rs 127,204.00**

### Totals (3 items, 18% GST)

| Output | Value |
|---|---|
| Net sales (ex-GST) | **Rs 310,660.00** |
| **Total profit (ex-GST)** | **Rs 13,660.00** |
| Overall margin | **4.40%** (markup 4.60%) |
| GST on sales | Rs 55,918.80 |
| Input GST | Rs 53,460.00 |
| **GST payable** | **Rs 2,458.80** |
| **Invoice total** | **Rs 366,578.80** |
| Purchase total (incl. GST) | Rs 350,460.00 |

**Sab se ahem check:** Invoice Rs 366,578.80 − Purchase total Rs 350,460.00 = **Rs 16,118.80** = Profit Rs 13,660.00 + GST payable Rs 2,458.80. ✅
Iska matlab: customer se jo extra paisa aata hai, wo do hisson mein hai — **tumhara profit** aur **government ka GST**. Dono ko mila dena sab se aam galti hai.

> **In English:** GST is money you collect on behalf of the government, not income. The shop keeps only the ex-GST profit.

---

## Step 2 — Scope Tay Karein (Kya Banana Hai, Kya Nahi)

Achhi app ka raaz: **ek waqt mein ek kaam, achhe se.**

**Kya banana hai:**
- ✅ Ek page ki web app, English mein
- ✅ 3 sample items pehle se bhare hue
- ✅ GST% editable (default 18%)
- ✅ Har item: net sell/kg, profit/kg, total profit, margin, invoice total
- ✅ 4 summary cards: Total Profit, Net Sales, GST Payable, Invoice Total
- ✅ Add / remove items, Reset to sample
- ✅ Copy summary, Download CSV, Print / Save PDF
- ✅ Mobile + desktop dono par achha lage
- ✅ Data sirf browser mein save ho (koi login nahi, koi server database nahi)

**Kya nahi banana (abhi ke liye):**
- ❌ Login / accounts
- ❌ Backend database
- ❌ Invoice PDF designing (print browser ka kaam hai)
- ❌ Stock / ledger / parties ka hisaab

**In English:** Keep it single-task, free, no login, no backend. The browser does the maths; the hosting only serves three static files.

---

## Step 3 — Math ko Screen se Alag Karein (`calc.js`)

Sab se pehla aur sab se ahem code file: **`calc.js`** — sirf calculation. Is mein koi HTML, koi button, koi design nahi. Isi liye isay **Node.js mein test karna asaan** hota hai.

### 3.1 UMD wrapper — browser + Node dono mein chalta hai

```js
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  // ... saara code ...
  return { num, clamp, calcItem, calcAll, formatMoney, /* ... */ };
});
```

**Roman Urdu:** Yeh wrapper file ko do jagah chalata hai — browser mein `<script src="calc.js">` se (`window.Calc`), aur Node test mein `import` se. Ek hi code, do jagah — copy-paste ki zaroorat nahi.

**In English:** UMD wrapper = one math file that works in the browser and in Node tests.

### 3.2 Input ko safe number banayein

```js
function num(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  var cleaned = String(value == null ? '' : value).replace(/,/g, '').trim();
  if (!cleaned) return 0;
  var n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}
```

**Kyun?** User blank field chhod sakta hai, comma likh sakta hai ("1,000"), ya galti se negative ya 150% discount likh sakta hai. `num()` har cheez ko safe number banata hai (blank = 0, comma ignore, NaN = 0), aur `clamp()` values ko limits mein rakhta hai:
- Cost, sell, qty: **0 se kam nahi** (`Math.max(0, num(...))`)
- Discount: **0% se 100%** ke darmiyan
- GST: **0% se 100%** ke darmiyan

### 3.3 Ek item ka hisaab — `calcItem`

```js
function calcItem(item, gstPct) {
  var src = item || {};
  var cost = Math.max(0, num(src.cost));
  var sell = Math.max(0, num(src.sell));
  var qty  = Math.max(0, num(src.qty));
  var discountPct = clamp(num(src.discount), 0, 100);
  var gstRate = clamp(num(gstPct), 0, 100) / 100;

  var netSellPerUnit = sell * (1 - discountPct / 100);
  var grossSale = sell * qty;
  var netSale = netSellPerUnit * qty;
  var discountAmount = grossSale - netSale;
  var totalCost = cost * qty;

  var profitPerUnit = netSellPerUnit - cost;
  var totalProfit = netSale - totalCost;
  var marginPct = netSale > 0 ? (totalProfit / netSale) * 100 : 0;
  var markupPct = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  var gstOnSale = netSale * gstRate;
  var gstOnPurchase = totalCost * gstRate;
  var gstPayable = gstOnSale - gstOnPurchase;

  var invoiceTotal = netSale + gstOnSale;
  var purchaseTotal = totalCost + gstOnPurchase;

  return { /* saari values */ };
}
```

**Dhyan dein:**
- `netSellPerUnit` mein discount **sell par pehle** lagta hai, phir GST alag se `netSale` par lagti hai.
- `marginPct` aur `markupPct` mein divide se pehle `> 0` check hai — warna zero se divide karne par `Infinity` ya `NaN` aata.
- `profitPerUnit` negative ho sakta hai (loss) — hum ne ise roka nahi, kyunki loss dikhana zaroori hai.

### 3.4 Sab items ka total — `calcAll`

```js
function calcAll(items, gstPct) {
  var rows = (Array.isArray(items) ? items : []).map(function (it) {
    return calcItem(it, gstPct);
  });
  // har field ko sum karein ...
  totals.marginPct = totals.netSale > 0 ? (totals.totalProfit / totals.netSale) * 100 : 0;
  totals.markupPct = totals.totalCost > 0 ? (totals.totalProfit / totals.totalCost) * 100 : 0;
  totals.cashDifference = totals.invoiceTotal - totals.purchaseTotal;
  return { rows: rows, totals: totals };
}
```

**Ahem baat:** Overall margin **total profit ÷ total net sales** hai — is liye 4.40% aata hai, na ke teenon margins (3.06%, 4.63%, 5.38%) ka average (jo 4.36% hota). Yeh ek aam galti hai jo hum ne pehle hi tay kar li.

### 3.5 Formatting helpers

- `formatMoney(n)` → `"Rs 13,660.00"` — cents par round, negative ke liye `-Rs ...`, har dafa 2 decimals
- `formatPct(n)` → `"4.40%"`
- `formatRate(n)` → `"18%"` ya `"12.5%"` — **string ya number dono** accept karta hai (is mein pehle ek bug aaya tha, neeche padhein)
- `formatQty(n)` → `"3,000"`
- `formatNumber(n, digits)` → general

---

## Step 4 — Math Pehle Test Karein (`test/calc.test.mjs`)

Code likhne ke baad **sab se pehle math ko test karein** — UI se pehle. Kyunke agar neeche hi galti hai to upar sab ghalat dikhega.

Hum ne **Node.js ka built-in test runner** use kiya (`node --test`), koi extra package nahi:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Calc = require('../calc.js'); // wahi calc.js jo browser use karti hai

test('sample rows: Urea profit/kg 3, total 3,000, GST payable 540, invoice 115,640', () => {
  const r = Calc.calcItem({ cost: 95, sell: 100, qty: 1000, discount: 2 }, 18);
  assert.equal(r.profitPerUnit, 3);
  assert.equal(r.totalProfit, 3000);
  assert.equal(r.gstPayable, 540);
  assert.equal(r.invoiceTotal, 115640);
});
```

Chalane ka tareeqa:

```bash
cd textile-trade-profit-calculator
node --test test/calc.test.mjs
```

**10 tests, sab pass** — yeh cover karte hain:

1. Urea row ke saare numbers
2. Soda Ash row (decimal: 4.86 profit/kg, 874.80 GST)
3. Soda BC row
4. **Totals** (net sales 310,660; profit 13,660; margin ~4.397; GST 2,458.80; invoice 366,578.80; cash difference 16,118.80)
5. **Loss case** (discount 10% → Urea loss)
6. Values **clamp** hoti hain (negative cost → 0, discount 150 → 100, GST 150 → 100)
7. **String aur blank inputs** (comma "1,200", blank fields = 0)
8. **Empty list** (0 items → sab totals 0, margin 0)
9. **0% GST** (GST payable 0, invoice = net sales)
10. **Formatters** (money, percent, rate, qty)

### Testing ne 2 asli bugs pakde (seekhne wali baat!)

- **Bug 1:** `formatRate` sirf number leta tha; jab GST input chhodne par string `"18"` aayi to formatting ghalat/`NaN` ho rahi thi. **Fix:** `formatRate` ke andar `num(n)` use kiya — ab `"18"`, `18`, `"12.5%"` jaise rate sab chalte hain.
- **Bug 2:** Test mein 100% GST par `clamp` check karne ke liye expected value ghalat likhi thi (test galat, code sahi). **Fix:** test ko sahi kiya aur samajh aaya ke test fail hone ka matlab hamesha code ka bug nahi hota — pehle yeh confirm karein ke expected value sahi hai.

> **In English:** Test the pure maths first. If a number is wrong at the bottom, the whole screen is wrong.

---

## Step 5 — Page ka Dhancha (`index.html`)

Ab screen banate hain. `index.html` mein 3 hisse hain:

### 5.1 Header + GST input

- Brand: **Textile Trade Services — Profit & GST Calculator** (complimentary tool)
- GST rate Input box (default 18) — editable
- Action buttons: **+ Add item**, **Copy summary**, **Download CSV**, **Print / Save PDF**, **Reset to sample**
- 4 summary cards: Total Profit (label badal kar "Total Loss" ho jata hai), Net Sales, GST Payable (credit ho to alag style), Invoice Total

```html
<input id="gst-input" type="number" inputmode="decimal" min="0" max="100"
       step="any" value="18" aria-describedby="gst-hint">
```

### 5.2 Items table

Har row mein 5 inputs + 5 live outputs + remove button:

| # | Input / Output | Field |
|---|---|---|
| 1 | Item name | input text |
| 2 | Cost Rs/kg (+GST) | input number |
| 3 | Sell Rs/kg (+GST) | input number |
| 4 | Qty (kg) | input number |
| 5 | Discount % | input number (0–100) |
| 6 | Net sell / kg | live output |
| 7 | Profit / kg | live output (loss ho to red) |
| 8 | Total profit | live output |
| 9 | Margin | live output |
| 10 | Invoice total (+GST) | live output |
| 11 | Remove | button |

Table ke neeche **totals footer row** hai (total qty, total profit, total margin, total invoice).

### 5.3 "How the numbers are worked out" section

Page par neeche yeh section hai jahan:
- Har formula likha hai (bilkul is guide ki tarah)
- **"GST is not your profit"** ka box hai
- **"Good to know"** assumptions hain (prices exclude GST, discount before GST, 18% default editable, full input-tax adjustment, not tax advice)

**Yeh section sirf decoration nahi** — yeh trust banata hai aur user ko samjhata hai ke number kahan se aaya.

**Accessibility:** inputs par `aria-label`, `scope` attributes, live summary ke liye ek `sr-only` status region (`id="status"`) jo screen readers ko batata hai ke kya hua (e.g. "Item removed", "Copied").

---

## Step 6 — Live Banayein: State, Render, Recalc

UI ki poori logic `index.html` ke `<script>` mein hai. Pattern simple hai:

```
state (data) → renderTable() (DOM) → recalc() (numbers update) → save() (localStorage)
```

### 6.1 State

```js
var STORAGE_KEY = 'tts-profit-gst-calculator-v1';
var SAMPLE_GST = 18;
var state = { gstPct: SAMPLE_GST, items: [] };
```

`state.items` ke har item mein `{ id, name, cost, sell, qty, discount }` hai. Inputs mein **strings** rakhi jati hain (jo user ne type kiya), taake typing karte hue cursor/blank field na toote — number sirf calculation ke waqt banta hai.

### 6.2 `renderTable()` — rows HTML se banana

`renderTable()` `state.items.map(...)` se har row ka HTML banata hai aur `tbody.innerHTML` mein daal deta hai. Har input par `data-field="cost"` wagera hota hai aur har output par `data-out="totalProfit"` wagera. **Har value `esc()` se escape hoti hai** (`&`, `<`, `>`, `"`, `'`) taake item name mein `<script>` jaise characters koi masla na karein.

**Ahem design choice:** typing par poori table dobara render **nahi** hoti (warna focus/cursor kho jata). Sirf `recalc()` chalta hai jo maujooda rows ke `[data-out]` spans ka text badalta hai. Table dobara sirf tab banti hai jab row add/remove/reset ho.

### 6.3 `recalc()` — sirf numbers update

```js
function recalc() {
  var result = Calc.calcAll(state.items, state.gstPct);

  state.items.forEach(function (item, i) {
    var tr = tbody.querySelector('tr[data-id="' + item.id + '"]');
    if (!tr) return;
    var r = result.rows[i];
    setOut(tr, 'netSellPerUnit', Calc.formatMoney(r.netSellPerUnit));
    setOut(tr, 'profitPerUnit', Calc.formatMoney(r.profitPerUnit), r.profitPerUnit < -0.004);
    setOut(tr, 'totalProfit', Calc.formatMoney(r.totalProfit), r.totalProfit < -0.004);
    setOut(tr, 'marginPct', Calc.formatPct(r.marginPct), r.marginPct < -0.004);
    setOut(tr, 'invoiceTotal', Calc.formatMoney(r.invoiceTotal));
  });

  updateSummary(result.totals);
  updateFoot(result.totals);
  updatePrintMeta();
}
```

`-0.004` threshold kyun? Formatting 2 decimals par round karti hai — agar profit `-0.001` hai to screen par `Rs 0.00` dikhega lekin red "loss" lag jayega. Is liye red sirf tab lagta hai jab loss **asli** ho.

### 6.4 Event delegation — ek hi listener, sab rows

Table ke andar 4 rows bhi ho sakti hain, 40 bhi. Har input par alag listener lagane ke bajaye **ek listener `tbody` par**:

```js
tbody.addEventListener('input', function (event) {
  var input = event.target.closest('input[data-field]');
  if (!input) return;
  var item = findItem(input.closest('tr[data-id]'));
  if (!item) return;
  item[input.getAttribute('data-field')] = input.value;
  if (input.getAttribute('data-field') !== 'name') recalc();
  save();
});
```

- **`input` event:** har keystroke par — value state mein save, numbers foran update, `localStorage` mein save.
- **`change` event:** jab field se bahar nikle — yahan **clamping** hoti hai (discount 150 → 100, negative cost → 0, GST 150 → 100).

**`localStorage` save/load:**

```js
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      gstPct: state.gstPct,
      items: state.items.map(function (it) {
        return { name: it.name, cost: it.cost, sell: it.sell, qty: it.qty, discount: it.discount };
      })
    }));
  } catch (e) { /* private mode mein bhi calculator chalta rahe */ }
}
```

Data sirf user ke **apne browser mein** rehta hai — kisi server par nahi jata. Is liye privacy bhi safe aur backend ki zaroorat bhi nahi.

---

## Step 7 — Design, Mobile aur Print (`styles.css`)

Design ka goal: **saaf, bharosemand, aur mobile par bhi aasan.** Koi bhaari library nahi — sirf CSS.

### 7.1 Design tokens + layout

- CSS variables (`:root`) mein colors, radius, shadows — ek jagah se poora theme
- Summary cards: desktop par 4 columns, mobile par 2 columns, bohat choti screen (≤350px) par 1 column
- Table wrap: `overflow-x: auto` — desktop ki patli window par table scroll hoti hai, page nahi

### 7.2 Mobile: table → cards (≤820px)

820px se neeche media query mein table ka display badal jata hai aur har `<td>` apna `data-label` use kar ke stack ho jata hai:

```css
@media (max-width: 820px) {
  .items-table thead { display: none; }
  .items-table tr { display: block; /* card */ }
  .items-table td { display: flex; justify-content: space-between; }
  .items-table td::before { content: attr(data-label); }
}
```

Isi liye HTML mein har `<td>` par `data-label="Cost Rs/kg (+GST)"` wagera likha hai. Screen par heading chhup jati hai lekin mobile card mein label `::before` se aa jata hai. **Yeh ek hi source of truth hai** — HTML badlein to mobile label bhi khud badal jayega.

### 7.3 Print / Save PDF

Print mein buttons, header aur footer chhup jate hain; sirf ek **print-only header** dikhta hai jis mein hota hai:

- "Textile Trade Services — Profit & GST Working"
- GST rate, date/time, items count, "Complimentary tool by Muhammad Usman"

Page size **A4 landscape** set hai, kyunki 11 columns ki table portrait mein fit nahi hoti. `@media print` mein inputs ke borders halke kiye jate hain taake print saaf lage.

### 7.4 Chhoti chhoti UX baatein

- Loss par red color + summary card ka label **"Total Loss"**
- GST negative (input-tax credit) ho to card par alag style aur sub-text: *"Input-tax credit of Rs ... (output ... − input ...)"*
- Buttons par feedback: "Copied!", "Downloaded!" (1.7 second ke liye)
- `Reset to sample` par confirm dialog — galti se data delete na ho
- Copy summary ka button text WhatsApp-ready hota hai

---

## Step 8 — Extra Outputs: Copy, CSV, Print

### Copy summary

`summaryText()` ek plain-text summary banata hai:

```
TEXTILE TRADE SERVICES — Profit & GST working
GST rate: 18% (prices exclude GST)

1. Urea Babar Sher
   Cost Rs 95.00/kg · Sell Rs 100.00/kg · Qty 1,000 kg · Discount 2%
   Net sell Rs 98.00/kg · Profit Rs 3.00/kg · Total profit Rs 3,000.00 · Margin 3.06%
...
TOTAL PROFIT (ex-GST): Rs 13,660.00  (margin 4.40% · markup 4.60%)
Net sales (ex-GST): Rs 310,660.00
GST payable (net): Rs 2,458.80
Invoice total (incl. GST): Rs 366,578.80

GST is not profit — it is collected on behalf of the government.
```

Pehle `navigator.clipboard.writeText()` try hota hai; agar browser allow na kare to purana `execCommand('copy')` fallback chalta hai.

### Download CSV

CSV mein **18 columns** hain (item, cost, sell, qty, discount, net sell/kg, profit/kg, total cost, gross sale, discount amount, net sale, total profit, margin, markup, GST on sale, GST on purchase, GST payable, invoice total), phir **TOTAL row**, phir GST rate, note aur generated date.

- Numbers mein full precision (6 decimals tak) — taake Excel mein dobara check ho sake
- Text cells `"` se quote hote hain agar comma ho
- File ke shuru mein **BOM (`\uFEFF`)** hai — is se Excel mein Urdu/Arabic item names bhi sahi dikhte hain

### Print / Save PDF

`window.print()` call hota hai; `beforeprint` par print header ka date/time/rate update ho jata hai. User "Save as PDF" choose kar sakta hai — koi extra library nahi.

---

## Step 9 — QA: App ko Tootne se Pehle Khud Todein

Do level par test kiya:

### 9.1 Calculation tests — 10/10 pass

```bash
node --test test/calc.test.mjs
```

(Yeh Step 4 mein dekha.)

### 9.2 Browser E2E — 46/46 pass

Hum ne **Chrome DevTools Protocol** se asli browser (headless Chrome) chalaya, koi extra npm package ke baghair. Har dafa page khol kar actions kiye aur numbers check kiye:

- **Initial values:** 3 rows, total profit Rs 13,660.00, net sales Rs 310,660.00, GST Rs 2,458.80, invoice Rs 366,578.80; Urea profit Rs 3,000; Soda Ash margin 4.63%; Soda BC net sell Rs 107.80 aur invoice Rs 127,204.00
- **GST 0%:** GST payable Rs 0, invoice = net sales, profit same; wapas 18% par sab wahi
- **Cost edit:** Urea cost 95 → 96: profit 12,660, GST 2,278.80; wapas 95
- **Loss:** discount 10% → row 1 net sell Rs 90; profit 5,660; row 1 par **red loss style**
- **Add item:** "Caustic Soda", cost 80, sell 90, qty 500, discount 0 → profit 18,660; net sales 355,660; GST 3,358.80; invoice 419,678.80; footer "Totals · 4 items"
- **Clamping:** discount 150 → 100; cost −10 → 0
- **Copy summary:** clipboard text mein "TOTAL PROFIT (ex-GST): Rs 18,660.00", naya item, invoice; button "Copied!"
- **Remove item:** confirm ke baad wapas 3 rows, profit 13,660
- **Reset to sample:** GST 18, 3 rows, profit 13,660
- **Reload persistence:** GST 17 karke reload → 17 bacha, GST payable Rs 2,322.20, profit unchanged
- **Empty state:** sab items delete → "No items yet" row, totals Rs 0.00
- **No uncaught JS errors**

### 9.3 Responsive overflow audit — 320px se 1440px

Ah E2E ne ek **asli CSS bug** pakda jo screenshot mein nazar nahi aata tha:

> **Bug:** 900px aur 1024px width par page ka **horizontal scroll** aa raha tha (`scrollWidth 1183` vs `innerWidth 900`). Wajah: table ki wrapper `position: relative` nahi thi aur kuch positioning/stacking ki wajah se table page ko chaura kar rahi thi. Fix ke baad `table-wrap` par `position: relative` lagaya aur hamesha overflow `none` mila.

Do aur chhote fix:
- ≤390px par summary cards 2 columns mein value overflow kar rahi thi → value ka font `clamp(1.08rem, 4.55vw, 1.24rem)` kiya
- 1-column breakpoint 390px se **350px** kiya, taake 360–390px phones par bhi 2 columns rahein

Ab audit result: **320, 360, 390, 414, 480, 600, 768, 820, 900, 1024, 1280, 1440 — har width par `scrollWidth = innerWidth`, overflow none.**

### 9.4 Screenshots se aankhon se check

Headless Chrome se desktop (1380px) aur mobile (390px) ke full-page screenshots liye aur dekhe: header, cards, table, formulas section, footer — sab theek.

> **In English:** QA ka matlab sirf "chal raha hai" nahi — numbers, edge cases, layout, persistence, aur errors sab check karna hai.

---

## Step 10 — Deploy: Cloudflare Workers par Live Karna

App static hai (3 files: `index.html`, `styles.css`, `calc.js`). Hum ne **Cloudflare Workers Static Assets** use kiya — free, fast, duniya bhar mein CDN, aur apna `*.workers.dev` URL.

### 10.1 Config file — `wrangler.jsonc`

```jsonc
{
  "name": "textile-trade-profit-calculator",
  "compatibility_date": "2026-12-26",
  "observability": { "enabled": true },
  "assets": { "directory": "." }
}
```

- `name` → URL banega `https://textile-trade-profit-calculator.musman4it.workers.dev`
- `assets.directory: "."` → isi folder ki files website banti hain

### 10.2 `.assetsignore` — dev files website par na jayein

```
.wrangler
/test
/README.md
/wrangler.jsonc
/.assetsignore
```

Isi wajah se live site par `/test/calc.test.mjs`, `/README.md`, `/wrangler.jsonc` **404** dete hain — sirf app ki 3 files public hain. (Yeh hum ne deploy ke baad check kiya.)

### 10.3 Deploy commands

```bash
cd textile-trade-profit-calculator
npx wrangler deploy
```

Cloudflare login ka tareeqa: hum ne pehle se authorized `cf` CLI ki OAuth token use ki — token ko shell ke environment variable mein temporary set kiya, deploy chalaya, phir hata diya. **Token kabhi code ya git mein commit na karein.**

Deploy output:

```
Uploaded 3 files
Uploaded textile-trade-profit-calculator
  https://textile-trade-profit-calculator.musman4it.workers.dev
```

### 10.4 Deploy ke baad verification (sirf deploy output par bharosa na karein!)

1. **HTTP checks:**
   - `/` → `200 text/html`
   - `/styles.css` → `200 text/css`
   - `/calc.js` → `200 text/javascript`
   - `/README.md`, `/test/calc.test.mjs`, `/wrangler.jsonc` → `404` (expected — ignored)
2. **Live E2E:** wahi 46 browser checks **live URL** par chalaye → **46/46 pass**
3. **Live responsive audit:** 320px–1440px par overflow none
4. **Screenshots:** live site ke desktop/mobile screenshots

> **In English:** Deploy is not done until you verify the live URL works — same tests, on the real address.

---

## Step 11 — GitHub par Publish Karna

Live app live hai, lekin log usay dhoondhenge kahan se? Is liye hum ne isay apne profile repo **`musman4it/musman4it`** mein publish kiya — taake log code bhi dekh sakein aur guide bhi, aur GitHub profile par green contribution squares bhi banein.

### 11.1 Repo mein app copy karein

```
profile-readme/
├── README.md                  ← Free Tools section add kiya
├── guides/
│   ├── step-01-hello-world-mcp.md
│   ├── career-guide-2027.md
│   ├── textile-trade-profit-calculator.md   ← yeh guide
├── apps/
│   └── textile-trade-profit-calculator/     ← app ka source
│       ├── index.html
│       ├── styles.css
│       ├── calc.js
│       ├── test/calc.test.mjs
│       ├── wrangler.jsonc
│       ├── .assetsignore
│       └── README.md
```

`.wrangler/` folder copy **nahi** kiya (wo build cache hai).

### 11.2 Root README update

Profile README mein naya **"Free Tools"** section add kiya:

- Live app ka link
- Guide link
- Source folder link
- "Free forever — no login, no ads, no data leaves the device. Not tax advice." note

### 11.3 Commit aur push

```bash
git add apps/textile-trade-profit-calculator guides/textile-trade-profit-calculator.md README.md
git commit -m "Add Textile Trade Services Profit & GST Calculator app and step-by-step guide"
git push origin main
```

Phir GitHub par links khol kar confirm kiya ke README, guide, aur source files sab 200 (visible) hain.

---

## Step 12 — Dukaan Wale ko Kaise Samjhayein (Handover)

App bhejne ke sath yeh chhota message kaafi hai:

> Assalam-o-Alaikum! Aap ke chemical store **Textile Trade Services** ke liye ek free Profit & GST calculator banaya hai. Ye link kholiye (phone ya computer par):
> **https://textile-trade-profit-calculator.musman4it.workers.dev**
>
> Ismein aap pehle se 3 items (Urea Babar Sher, Soda Ash, Soda BC) dekh sakte hain. Apne item ka **cost (GST ke bina), sell (GST ke bina), qty aur discount** likhein — neeche foran **asli profit, GST payable aur total invoice** dikh jayega. GST rate upar se badal sakte hain (abhi 18% rakha hai). Data aap ke phone mein hi save hota hai. Bilkul free hai, koi login nahi.
>
> Ek baat zaroor check kar lein: GST rate 18% sahi hai ya aap ke invoice par kuch aur? Aur kya khareedari ka GST poora adjust hota hai?

### Un se yeh 4 sawal poochein (feedback)

1. **GST rate** 18% sahi hai ya aap ke invoices par kuch aur (e.g. 17% / 12%)?
2. Kya aap ke cost/sell prices **GST ke bina** hote hain ya kabhi kabhi **GST shamil** hote hain?
3. **Discount** selling price par lagta hai (jaisa hum ne samjha) — sahi hai?
4. Kya item ka unit hamesha **kg** hota hai ya kuch items **bag/bottle/litre** se bikte hain?

Jawab ke mutabiq hum app ko update karenge — aur kyunki math alag file (`calc.js`) mein hai, sirf formula badalna hoga, design nahi.

---

## Aap Khud Isay Kaise Chalayein / Badlein

### Local chalana (koi install nahi)

```bash
# bas index.html ko browser mein double-click karein
# ya folder mein:
npx serve .
```

### Tests chalana

```bash
cd textile-trade-profit-calculator
node --test test/calc.test.mjs     # 10 math tests
```

### Kuch badalna ho to kahan jayein?

| Kya badalna hai | File | Kahan |
|---|---|---|
| GST default rate | `index.html` | `SAMPLE_GST = 18` aur `gst-input` ki `value="18"` |
| Sample items | `index.html` | `SAMPLE_ITEMS` array |
| Koi formula | `calc.js` | `calcItem()` — phir `test/calc.test.mjs` bhi update karein |
| Rang/design | `styles.css` | `:root` variables |
| Mobile breakpoint | `styles.css` | `@media (max-width: 820px)` |
| Print layout | `styles.css` | `@media print` aur `@page` |
| Deploy URL/naam | `wrangler.jsonc` | `"name"` |

### Dobara deploy karna

```bash
cd textile-trade-profit-calculator
npx wrangler deploy
```

Har deploy ke baad live URL par wahi checks dobara chalayein.

---

## Aage Kya Ho Sakta Hai? (Next Steps)

1. **MCP tool version** — wahi `calc.js` ko ek remote MCP server (Cloudflare Workers) par laga kar Claude/ChatGPT se poochein: *"Urea 1000 kg, cost 95, sell 100, 2% discount, 18% GST — profit aur GST batao."* (Step 01 `learn-mcp` ka pattern bilkul yahi hai.)
2. **Dukaan ki asli feedback** ke baad items/units/rates update karna
3. **Multi-currency / multi-unit** support (bag, litre, dozen)
4. **Urdu UI toggle**
5. **Invoice number, date, party name** print header mein add karna
6. **Monthly sales summary** (multiple invoices save karke total GST)

---

## Quick Revision: 12 Steps

| Step | Kaam | Result |
|---|---|---|
| 0 | Problem samjhi | Dukaan wale ko asli profit + GST ka farq chahiye |
| 1 | Rules + formulas tay kiye | 10 formulas, 18% default, discount before GST |
| 2 | Scope chhota rakha | One-page, no login, no backend |
| 3 | Math alag file mein likhi | `calc.js` — `calcItem`, `calcAll`, formatters |
| 4 | Math test ki | 10/10 Node tests pass; 2 bugs pakde |
| 5 | Page ka dhancha banaya | `index.html` — inputs, table, cards, formulas section |
| 6 | Live logic likhi | state → render → recalc → save (localStorage) |
| 7 | Design + mobile + print | Cards ≤820px, print-only header, A4 landscape |
| 8 | Extra outputs | Copy summary, CSV (18 cols), Print/PDF, Reset |
| 9 | QA | 10 unit + 46 E2E pass; overflow bug fix; 320–1440px clean |
| 10 | Deploy | Cloudflare Workers → live URL; live par dobara verify |
| 11 | Publish | GitHub profile repo: app + guide + README Free Tools |
| 12 | Handover | Shopkeeper ke liye message + 4 feedback sawal |

---

**Banaya gaya:** Muhammad Usman · musman4it@gmail.com · [github.com/musman4it](https://github.com/musman4it)
**Yeh guide aur app hamesha free hain — kisi bhi qeemat par resell na karein.**
