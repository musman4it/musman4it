/*
 * Textile Trade Services — Profit & GST Calculator
 * Pure calculation helpers. No dependencies; works in the browser and in Node tests.
 *
 * Rules used (shown in the app's "How this works" section):
 *  - All purchase (cost) and selling prices are EXCLUDING GST ("plus GST").
 *  - Discount % is applied to the selling price BEFORE GST.
 *  - Net selling price / kg = sell * (1 - discount% / 100)
 *  - Profit = (net selling price - cost) * qty   (GST is NOT profit)
 *  - GST on sales = net sales * GST%, input GST = total cost * GST%
 *  - GST payable = GST on sales - input GST   (negative = input tax credit)
 *  - Invoice total = net sales + GST on sales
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

  function calcItem(item, gstPct) {
    var src = item || {};
    var cost = Math.max(0, num(src.cost));
    var sell = Math.max(0, num(src.sell));
    var qty = Math.max(0, num(src.qty));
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

    return {
      cost: cost,
      sell: sell,
      qty: qty,
      discountPct: discountPct,
      netSellPerUnit: netSellPerUnit,
      grossSale: grossSale,
      netSale: netSale,
      discountAmount: discountAmount,
      totalCost: totalCost,
      profitPerUnit: profitPerUnit,
      totalProfit: totalProfit,
      marginPct: marginPct,
      markupPct: markupPct,
      gstOnSale: gstOnSale,
      gstOnPurchase: gstOnPurchase,
      gstPayable: gstPayable,
      invoiceTotal: invoiceTotal,
      purchaseTotal: purchaseTotal
    };
  }

  function calcAll(items, gstPct) {
    var rows = (Array.isArray(items) ? items : []).map(function (it) {
      return calcItem(it, gstPct);
    });

    var totals = {
      qty: 0,
      totalCost: 0,
      grossSale: 0,
      discountAmount: 0,
      netSale: 0,
      totalProfit: 0,
      gstOnSale: 0,
      gstOnPurchase: 0,
      gstPayable: 0,
      invoiceTotal: 0,
      purchaseTotal: 0
    };

    rows.forEach(function (r) {
      totals.qty += r.qty;
      totals.totalCost += r.totalCost;
      totals.grossSale += r.grossSale;
      totals.discountAmount += r.discountAmount;
      totals.netSale += r.netSale;
      totals.totalProfit += r.totalProfit;
      totals.gstOnSale += r.gstOnSale;
      totals.gstOnPurchase += r.gstOnPurchase;
      totals.gstPayable += r.gstPayable;
      totals.invoiceTotal += r.invoiceTotal;
      totals.purchaseTotal += r.purchaseTotal;
    });

    totals.marginPct = totals.netSale > 0 ? (totals.totalProfit / totals.netSale) * 100 : 0;
    totals.markupPct = totals.totalCost > 0 ? (totals.totalProfit / totals.totalCost) * 100 : 0;
    totals.cashDifference = totals.invoiceTotal - totals.purchaseTotal;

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

  function formatQty(n) {
    if (!Number.isFinite(n)) n = 0;
    var v = Math.round(n * 1000) / 1000;
    if (v === 0) v = 0;
    return v.toLocaleString('en-US', { maximumFractionDigits: 3 });
  }

  return {
    num: num,
    clamp: clamp,
    calcItem: calcItem,
    calcAll: calcAll,
    formatMoney: formatMoney,
    formatNumber: formatNumber,
    formatPct: formatPct,
    formatRate: formatRate,
    formatQty: formatQty
  };
});
