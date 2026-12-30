/*
 * Profit & GST Calculator (Universal Blank Form)
 * Pure calculation helpers. No dependencies; works in the browser (window.Calc)
 * and in Node tests.
 *
 * Rules:
 *  - Qty is the quantity (kg, bags, pcs ...). Blank qty counts as 1.
 *  - Cost Price and Sale Price are PER-UNIT rates, entered EXCLUDING GST ("plus GST").
 *  - Line cost                = cost per unit * qty
 *  - Line sale                = sale per unit * qty
 *  - Discount applies to Line sale BEFORE GST.
 *      percent mode: discount = line sale * discount% / 100
 *      amount mode : discount = entered Rs value (clamped to 0..line sale)
 *  - Net sale (ex-GST)        = line sale - discount
 *  - GST value (output)       = net sale * GST%
 *  - NET (invoice line)       = net sale + GST value
 *  - Input GST                = line cost * GST%
 *  - Additional expenses     = warehouse + delivery + off-loading (Rs, total)
 *  - Total cost               = total line cost + additional expenses
 *  - Profit (ex-GST)          = net sale - total cost
 *  - GST payable (net)        = GST value - input GST   (negative = credit)
 *  - Margin %                 = profit / net sale * 100
 *  - Markup %                 = profit / total cost * 100
 *  - Cash identity            = NET - (total cost + input GST) = profit + GST payable
 *
 * Additional expenses reduce profit only. They do NOT change output GST, input GST
 * or the invoice total (no GST is assumed on these expenses in this simplified tool).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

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

  function calcItem(item, gstPct, discountMode) {
    var src = item || {};
    var mode = discountMode === 'amt' ? 'amt' : 'pct';
    var rawQty = src.qty;
    var qty = (rawQty === undefined || rawQty === null || String(rawQty).trim() === '')
      ? 1
      : Math.max(0, num(rawQty));
    var unitCost = Math.max(0, num(src.cost));
    var unitSell = Math.max(0, num(src.sell));
    var cost = unitCost * qty;
    var sell = unitSell * qty;
    var gstRate = clamp(num(gstPct), 0, 100) / 100;

    var rawDiscount = Math.max(0, num(src.discount));
    var discountAmount;
    var discountPct;
    if (mode === 'amt') {
      discountAmount = Math.min(rawDiscount, sell);
      discountPct = sell > 0 ? (discountAmount / sell) * 100 : 0;
    } else {
      discountPct = clamp(rawDiscount, 0, 100);
      discountAmount = (sell * discountPct) / 100;
    }

    var netSale = sell - discountAmount;
    var gstValue = netSale * gstRate;
    var netAmount = netSale + gstValue;
    var inputGst = cost * gstRate;
    var profit = netSale - cost;
    var gstPayable = gstValue - inputGst;
    var marginPct = netSale > 0 ? (profit / netSale) * 100 : 0;
    var markupPct = cost > 0 ? (profit / cost) * 100 : 0;

    return {
      qty: qty,
      unitCost: unitCost,
      unitSell: unitSell,
      cost: cost,
      sell: sell,
      discountMode: mode,
      discountInput: mode === 'amt' ? discountAmount : discountPct,
      discountPct: discountPct,
      discountAmount: discountAmount,
      netSale: netSale,
      gstValue: gstValue,
      netAmount: netAmount,
      inputGst: inputGst,
      profit: profit,
      gstPayable: gstPayable,
      marginPct: marginPct,
      markupPct: markupPct
    };
  }

  function normalizeExpenses(src) {
    if (src == null) return { warehouse: 0, delivery: 0, offloading: 0, total: 0 };
    if (typeof src === 'number' || typeof src === 'string') {
      // Convenience: a single number/string is treated as one lump-sum expense.
      var lump = Math.max(0, num(src));
      return { warehouse: 0, delivery: 0, offloading: 0, total: lump };
    }
    var warehouse = Math.max(0, num(src.warehouse));
    var delivery = Math.max(0, num(src.delivery));
    var offloading = Math.max(0, num(src.offloading));
    return {
      warehouse: warehouse,
      delivery: delivery,
      offloading: offloading,
      total: warehouse + delivery + offloading
    };
  }

  function calcAll(items, gstPct, discountMode, expenses) {
    var list = Array.isArray(items) ? items : [];
    var rows = list.map(function (it) {
      return calcItem(it, gstPct, discountMode);
    });
    var ex = normalizeExpenses(expenses);

    var totals = {
      qty: 0,
      cost: 0,
      sell: 0,
      discountAmount: 0,
      netSale: 0,
      gstValue: 0,
      netAmount: 0,
      inputGst: 0,
      profit: 0,
      gstPayable: 0
    };

    rows.forEach(function (r, i) {
      var raw = list[i] || {};
      var hasRawQty = raw.qty !== undefined && raw.qty !== null && String(raw.qty).trim() !== '';
      // Blank rows (no rates, no explicit qty) do not add to the total quantity.
      if (hasRawQty || r.cost !== 0 || r.sell !== 0) totals.qty += r.qty;
      totals.cost += r.cost;
      totals.sell += r.sell;
      totals.discountAmount += r.discountAmount;
      totals.netSale += r.netSale;
      totals.gstValue += r.gstValue;
      totals.netAmount += r.netAmount;
      totals.inputGst += r.inputGst;
      totals.profit += r.profit;
      totals.gstPayable += r.gstPayable;
    });

    // Additional expenses increase the cost base and reduce profit only.
    totals.warehouse = ex.warehouse;
    totals.delivery = ex.delivery;
    totals.offloading = ex.offloading;
    totals.expenses = ex.total;
    totals.totalCost = totals.cost + ex.total;
    totals.profit -= ex.total;

    totals.marginPct = totals.netSale > 0 ? (totals.profit / totals.netSale) * 100 : 0;
    totals.markupPct = totals.totalCost > 0 ? (totals.profit / totals.totalCost) * 100 : 0;
    totals.cashDifference = totals.netAmount - (totals.totalCost + totals.inputGst);

    return { rows: rows, totals: totals };
  }

  function formatMoney(n) {
    if (!Number.isFinite(n)) n = 0;
    var cents = Math.round(n * 100);
    if (cents === 0) cents = 0;
    var sign = cents < 0 ? '-' : '';
    var abs = Math.abs(cents) / 100;
    return sign + 'Rs ' + abs.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatNumber(n, digits) {
    if (!Number.isFinite(n)) n = 0;
    var d = typeof digits === 'number' ? digits : 2;
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function formatQty(n) {
    if (!Number.isFinite(n)) n = 0;
    var v = Math.round(n * 1000) / 1000;
    if (v === 0) v = 0;
    return v.toLocaleString('en-US', { maximumFractionDigits: 3 });
  }

  function formatPct(n) {
    if (!Number.isFinite(n)) n = 0;
    var r = Math.round(n * 100) / 100;
    if (r === 0) r = 0;
    return r.toFixed(2) + '%';
  }

  function formatRate(n) {
    var v = Math.round(num(n) * 100) / 100;
    if (v === 0) v = 0;
    return String(v) + '%';
  }

  /* ---------- Amount in words (Pakistani/Indian grouping: crore, lakh, thousand) ---------- */

  var WORDS_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var WORDS_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function wordsUnder100(n) {
    if (n < 20) return WORDS_ONES[n];
    var t = Math.floor(n / 10);
    var o = n % 10;
    return WORDS_TENS[t] + (o ? '-' + WORDS_ONES[o] : '');
  }

  function wordsUnder1000(n) {
    var h = Math.floor(n / 100);
    var rest = n % 100;
    var parts = [];
    if (h) parts.push(WORDS_ONES[h] + ' Hundred');
    if (rest) parts.push(wordsUnder100(rest));
    return parts.join(' ');
  }

  function amountInWords(value) {
    var v = num(value);
    if (v < 0) v = 0;
    var totalPaisa = Math.round(v * 100);
    var rupees = Math.floor(totalPaisa / 100);
    var paisa = totalPaisa % 100;

    var parts = [];
    var crore = Math.floor(rupees / 10000000);
    rupees = rupees % 10000000;
    var lakh = Math.floor(rupees / 100000);
    rupees = rupees % 100000;
    var thousand = Math.floor(rupees / 1000);
    rupees = rupees % 1000;

    if (crore) parts.push(wordsUnder1000(crore) + ' Crore');
    if (lakh) parts.push(wordsUnder100(lakh) + ' Lakh');
    if (thousand) parts.push(wordsUnder100(thousand) + ' Thousand');
    if (rupees) parts.push(wordsUnder1000(rupees));

    var words = parts.length ? parts.join(' ') : 'Zero';
    var out = 'Rupees ' + words;
    if (paisa > 0) out += ' and ' + wordsUnder100(paisa) + ' Paisa';
    return out + ' Only';
  }

  return {
    num: num,
    clamp: clamp,
    calcItem: calcItem,
    calcAll: calcAll,
    normalizeExpenses: normalizeExpenses,
    formatMoney: formatMoney,
    formatNumber: formatNumber,
    formatQty: formatQty,
    formatPct: formatPct,
    formatRate: formatRate,
    amountInWords: amountInWords
  };
});
