import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Calc = require('../calc.js');

const SAMPLE_ITEMS = [
  { name: 'Urea Babar Sher', cost: 95, sell: 100, qty: 1000, discount: 2 },
  { name: 'Soda Ash', cost: 100, sell: 107, qty: 1000, discount: 2 },
  { name: 'Soda BC', cost: 102, sell: 110, qty: 1000, discount: 2 }
];
const GST = 18;

function close(actual, expected, eps = 1e-7, label = '') {
  assert.ok(Math.abs(actual - expected) < eps, `${label} expected ${expected}, got ${actual}`);
}

test('sample row 1 — Urea Babar Sher', () => {
  const r = Calc.calcItem(SAMPLE_ITEMS[0], GST);
  close(r.netSellPerUnit, 98, 1e-7, 'net sell/kg');
  close(r.discountAmount, 2000, 1e-7, 'discount');
  close(r.netSale, 98000, 1e-7, 'net sale');
  close(r.totalCost, 95000, 1e-7, 'total cost');
  close(r.profitPerUnit, 3, 1e-7, 'profit/kg');
  close(r.totalProfit, 3000, 1e-7, 'total profit');
  close(r.marginPct, 3.061224489795918, 1e-6, 'margin %');
  close(r.markupPct, 3.1578947368421053, 1e-6, 'markup %');
  close(r.gstOnSale, 17640, 1e-7, 'GST on sale');
  close(r.gstOnPurchase, 17100, 1e-7, 'input GST');
  close(r.gstPayable, 540, 1e-7, 'GST payable');
  close(r.invoiceTotal, 115640, 1e-7, 'invoice total');
});

test('sample row 2 — Soda Ash', () => {
  const r = Calc.calcItem(SAMPLE_ITEMS[1], GST);
  close(r.netSellPerUnit, 104.86, 1e-7);
  close(r.profitPerUnit, 4.86, 1e-7);
  close(r.totalProfit, 4860, 1e-7);
  close(r.marginPct, 4.63475014304711, 1e-6);
  close(r.gstPayable, 874.8, 1e-7);
  close(r.invoiceTotal, 123734.8, 1e-7);
});

test('sample row 3 — Soda BC', () => {
  const r = Calc.calcItem(SAMPLE_ITEMS[2], GST);
  close(r.netSellPerUnit, 107.8, 1e-7);
  close(r.profitPerUnit, 5.8, 1e-7);
  close(r.totalProfit, 5800, 1e-7);
  close(r.marginPct, 5.380333951762523, 1e-6);
  close(r.gstPayable, 1044, 1e-7);
  close(r.invoiceTotal, 127204, 1e-7);
});

test('sample totals for all 3 items', () => {
  const { rows, totals } = Calc.calcAll(SAMPLE_ITEMS, GST);
  assert.equal(rows.length, 3);
  close(totals.qty, 3000, 1e-9);
  close(totals.totalCost, 297000, 1e-6);
  close(totals.grossSale, 317000, 1e-6);
  close(totals.discountAmount, 6340, 1e-6);
  close(totals.netSale, 310660, 1e-6);
  close(totals.totalProfit, 13660, 1e-6);
  close(totals.marginPct, 4.397090066310436, 1e-6);
  close(totals.markupPct, 4.599326599326599, 1e-6);
  close(totals.gstOnSale, 55918.8, 1e-6);
  close(totals.gstOnPurchase, 53460, 1e-6);
  close(totals.gstPayable, 2458.8, 1e-6);
  close(totals.invoiceTotal, 366578.8, 1e-6);
  close(totals.purchaseTotal, 350460, 1e-6);
  // Invoice − purchase (incl. GST) = profit + GST payable (never the full cash difference as profit)
  close(totals.cashDifference, 16118.8, 1e-6);
  close(totals.cashDifference, totals.totalProfit + totals.gstPayable, 1e-6);
});

test('loss-making item shows negative profit, margin and GST credit', () => {
  const r = Calc.calcItem({ cost: 100, sell: 95, qty: 10, discount: 0 }, GST);
  close(r.totalProfit, -50, 1e-9);
  close(r.marginPct, -5.263157894736842, 1e-6);
  close(r.gstPayable, -9, 1e-9);
  close(r.invoiceTotal, 1121, 1e-9);
  assert.ok(r.totalProfit < 0);
});

test('discount is clamped to 0–100 and GST rate is clamped to 0–100', () => {
  const over = Calc.calcItem({ cost: 10, sell: 20, qty: 5, discount: 150 }, 150);
  assert.equal(over.discountPct, 100);
  close(over.netSellPerUnit, 0, 1e-12);
  close(over.totalProfit, -50, 1e-12);
  close(over.gstOnSale, 0, 1e-12);
  close(over.gstOnPurchase, 50, 1e-12); // 50 cost × 100% clamped GST
  close(over.gstPayable, -50, 1e-12);

  const negative = Calc.calcItem({ cost: -5, sell: 20, qty: -3, discount: -4 }, -18);
  assert.equal(negative.cost, 0);
  assert.equal(negative.qty, 0);
  assert.equal(negative.discountPct, 0);
  close(negative.gstOnSale, 0, 1e-12);
  close(negative.gstPayable, 0, 1e-12);
});

test('strings with commas, spaces and blanks are handled safely', () => {
  const r = Calc.calcItem({ cost: ' 1,250.50 ', sell: '1,300', qty: '2', discount: '2.5' }, '17');
  close(r.cost, 1250.5, 1e-9);
  close(r.sell, 1300, 1e-9);
  close(r.netSellPerUnit, 1267.5, 1e-9);
  close(r.discountAmount, 65, 1e-9);
  close(r.totalProfit, 34, 1e-9);
  close(r.gstOnSale, 430.95, 1e-9);
  close(r.gstOnPurchase, 425.17, 1e-9);
  close(r.gstPayable, 5.78, 1e-9);

  const blank = Calc.calcItem({ cost: '', sell: '', qty: '', discount: '' }, '');
  assert.equal(blank.totalProfit, 0);
  assert.equal(blank.invoiceTotal, 0);
  assert.equal(blank.marginPct, 0);
  assert.equal(blank.markupPct, 0);
});

test('empty list returns zeroed totals without NaN', () => {
  const { rows, totals } = Calc.calcAll([], GST);
  assert.equal(rows.length, 0);
  assert.equal(totals.totalProfit, 0);
  assert.equal(totals.netSale, 0);
  assert.equal(totals.invoiceTotal, 0);
  assert.equal(totals.marginPct, 0);
  assert.equal(totals.cashDifference, 0);
});

test('zero GST gives no GST payable', () => {
  const { totals } = Calc.calcAll(SAMPLE_ITEMS, 0);
  assert.equal(totals.gstOnSale, 0);
  assert.equal(totals.gstOnPurchase, 0);
  assert.equal(totals.gstPayable, 0);
  close(totals.invoiceTotal, totals.netSale, 1e-9);
  close(totals.totalProfit, 13660, 1e-6);
});

test('formatters', () => {
  assert.equal(Calc.formatMoney(13660), 'Rs 13,660.00');
  assert.equal(Calc.formatMoney(2458.8), 'Rs 2,458.80');
  assert.equal(Calc.formatMoney(-50), '-Rs 50.00');
  assert.equal(Calc.formatMoney(-0.0001), 'Rs 0.00');
  assert.equal(Calc.formatMoney(0), 'Rs 0.00');
  assert.equal(Calc.formatPct(4.397090066310436), '4.40%');
  assert.equal(Calc.formatPct(-5.263157894736842), '-5.26%');
  assert.equal(Calc.formatPct(0), '0.00%');
  assert.equal(Calc.formatRate(18), '18%');
  assert.equal(Calc.formatRate('12.50'), '12.5%');
  assert.equal(Calc.formatRate(0), '0%');
  assert.equal(Calc.formatQty(3000), '3,000');
  assert.equal(Calc.formatQty(1000.5), '1,000.5');
  assert.equal(Calc.formatNumber(1234.5, 2), '1,234.50');
});
