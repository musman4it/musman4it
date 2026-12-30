import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Calc = require('../calc.js');

const EPS = 1e-9;
function near(actual, expected, msg) {
  assert.ok(Math.abs(actual - expected) < 1e-6, (msg || 'near') + `: expected ${expected}, got ${actual}`);
}

test('blank/empty item gives zeros and never NaN', () => {
  const r = Calc.calcItem({}, 18);
  assert.equal(r.cost, 0);
  assert.equal(r.sell, 0);
  assert.equal(r.discountAmount, 0);
  assert.equal(r.netSale, 0);
  assert.equal(r.gstValue, 0);
  assert.equal(r.netAmount, 0);
  assert.equal(r.profit, 0);
  assert.equal(r.gstPayable, 0);
  assert.equal(r.marginPct, 0);
  assert.equal(r.markupPct, 0);
});

test('single line: sell 100, cost 95, discount 2%, GST 18%', () => {
  const r = Calc.calcItem({ cost: 95, sell: 100, discount: 2 }, 18);
  near(r.discountAmount, 2);
  near(r.netSale, 98);
  near(r.gstValue, 17.64);
  near(r.netAmount, 115.64);
  near(r.inputGst, 17.10);
  near(r.profit, 3);
  near(r.gstPayable, 0.54);
  near(r.marginPct, (3 / 98) * 100);
  near(r.markupPct, (3 / 95) * 100);
});

test('line values without qty: cost 95,000 / sale 100,000 / 2% discount / 18% GST', () => {
  const r = Calc.calcItem({ cost: 95000, sell: 100000, discount: 2 }, 18);
  near(r.discountAmount, 2000);
  near(r.netSale, 98000);
  near(r.gstValue, 17640);
  near(r.netAmount, 115640);
  near(r.inputGst, 17100);
  near(r.profit, 3000);
  near(r.gstPayable, 540);
});

test('three-line totals match the original worked example', () => {
  const items = [
    { name: 'Urea Babar Sher', cost: 95000, sell: 100000, discount: 2 },
    { name: 'Soda Ash', cost: 100000, sell: 107000, discount: 2 },
    { name: 'Soda BC', cost: 102000, sell: 110000, discount: 2 }
  ];
  const { rows, totals } = Calc.calcAll(items, 18);
  assert.equal(rows.length, 3);
  near(totals.cost, 297000);
  near(totals.sell, 317000);
  near(totals.discountAmount, 6340);
  near(totals.netSale, 310660);
  near(totals.gstValue, 55918.80);
  near(totals.inputGst, 53460);
  near(totals.gstPayable, 2458.80);
  near(totals.netAmount, 366578.80);
  near(totals.profit, 13660);
  near(totals.marginPct, (13660 / 310660) * 100);
  near(totals.markupPct, (13660 / 297000) * 100);
  near(totals.cashDifference, 16118.80);
  near(totals.profit + totals.gstPayable, totals.cashDifference);
});

test('qty: per-unit rates are multiplied by quantity (blank qty = 1, 0 qty = zero line)', () => {
  const r = Calc.calcItem({ cost: 95, sell: 100, qty: 2, discount: 2 }, 18);
  near(r.qty, 2);
  near(r.unitCost, 95);
  near(r.unitSell, 100);
  near(r.cost, 190);
  near(r.sell, 200);
  near(r.discountAmount, 4);
  near(r.netSale, 196);
  near(r.gstValue, 35.28);
  near(r.netAmount, 231.28);
  near(r.inputGst, 34.20);
  near(r.profit, 6);
  near(r.gstPayable, 1.08);
  near(r.marginPct, (6 / 196) * 100);
  near(r.markupPct, (6 / 190) * 100);

  // blank / missing qty counts as 1 (old behaviour unchanged)
  for (const q of [undefined, null, '', '   ']) {
    const one = Calc.calcItem({ cost: 95, sell: 100, qty: q, discount: 2 }, 18);
    near(one.qty, 1);
    near(one.cost, 95);
    near(one.sell, 100);
    near(one.netAmount, 115.64);
  }

  // decimal quantity (kg)
  const kg = Calc.calcItem({ cost: '95', sell: '100', qty: '1.5', discount: '2' }, 18);
  near(kg.qty, 1.5);
  near(kg.cost, 142.5);
  near(kg.sell, 150);
  near(kg.discountAmount, 3);
  near(kg.netSale, 147);
  near(kg.gstValue, 26.46);
  near(kg.netAmount, 173.46);
  near(kg.profit, 4.5);

  // zero or negative qty wipes the line
  const zero = Calc.calcItem({ cost: 95, sell: 100, qty: 0, discount: 2 }, 18);
  near(zero.qty, 0);
  near(zero.cost, 0);
  near(zero.sell, 0);
  near(zero.netAmount, 0);
  near(zero.profit, 0);
  const neg = Calc.calcItem({ cost: 95, sell: 100, qty: -3 }, 18);
  near(neg.qty, 0);
  near(neg.netAmount, 0);
});

test('qty totals with decimal quantities, Rs discount and expenses', () => {
  const items = [
    { name: 'A', cost: 100, sell: 120, qty: 10, discount: 5 },
    { name: 'B', cost: 50, sell: 60, qty: 2.5, discount: 0 }
  ];
  // A: sale 1200, discount 60, netSale 1140, GST 205.20, net 1345.20, cost 1000, input GST 180, profit 140
  // B: sale 150, discount 0, netSale 150, GST 27, net 177, cost 125, input GST 22.50, profit 25
  const { rows, totals } = Calc.calcAll(items, 18, 'pct', { warehouse: 100 });
  near(rows[0].netAmount, 1345.20);
  near(rows[1].netAmount, 177);
  near(totals.qty, 12.5);
  near(totals.cost, 1125);
  near(totals.sell, 1350);
  near(totals.discountAmount, 60);
  near(totals.netSale, 1290);
  near(totals.gstValue, 232.20);
  near(totals.netAmount, 1522.20);
  near(totals.inputGst, 202.50);
  near(totals.expenses, 100);
  near(totals.totalCost, 1225);
  near(totals.profit, 65);
  near(totals.gstPayable, 29.70);
  near(totals.marginPct, (65 / 1290) * 100);
  near(totals.markupPct, (65 / 1225) * 100);
  near(totals.cashDifference, 94.70);
  near(totals.profit + totals.gstPayable, totals.cashDifference);

  // Rs-mode discount is a total discount on the line (clamped to line sale)
  const amt = Calc.calcItem({ cost: 80, sell: 100, qty: 3, discount: 50 }, 18, 'amt');
  near(amt.sell, 300);
  near(amt.discountAmount, 50);
  near(amt.netSale, 250);
  near(amt.gstValue, 45);
  near(amt.netAmount, 295);
  const over = Calc.calcItem({ cost: 80, sell: 100, qty: 3, discount: 9999 }, 18, 'amt');
  near(over.discountAmount, 300);
  near(over.netSale, 0);
  near(over.netAmount, 0);
});

test('blank rows do not inflate total qty; explicit qty counts', () => {
  const { totals } = Calc.calcAll([
    { name: '', cost: '', sell: '', discount: '', qty: '' },
    { name: '', cost: '', sell: '', discount: '', qty: '' },
    { name: 'Only qty', cost: '', sell: '', discount: '', qty: '7' }
  ], 18);
  near(totals.qty, 7);
  near(totals.netAmount, 0);
  const empty = Calc.calcAll([], 18);
  assert.equal(empty.totals.qty, 0);
});

test('additional expenses (warehouse, delivery, off-loading) reduce profit only', () => {
  const items = [
    { name: 'Urea Babar Sher', cost: 95000, sell: 100000, discount: 2 },
    { name: 'Soda Ash', cost: 100000, sell: 107000, discount: 2 },
    { name: 'Soda BC', cost: 102000, sell: 110000, discount: 2 }
  ];
  const { totals } = Calc.calcAll(items, 18, 'pct', { warehouse: 5000, delivery: 3000, offloading: 1000 });
  near(totals.warehouse, 5000);
  near(totals.delivery, 3000);
  near(totals.offloading, 1000);
  near(totals.expenses, 9000);
  near(totals.totalCost, 306000);
  near(totals.profit, 4660);
  near(totals.netSale, 310660);
  near(totals.gstValue, 55918.80);
  near(totals.inputGst, 53460);
  near(totals.gstPayable, 2458.80);
  near(totals.netAmount, 366578.80);
  near(totals.marginPct, (4660 / 310660) * 100);
  near(totals.markupPct, (4660 / 306000) * 100);
  near(totals.cashDifference, 4660 + 2458.80);
  near(totals.profit + totals.gstPayable, totals.cashDifference);

  // negative / junk expenses are ignored; comma strings work
  const neg = Calc.calcAll(items, 18, 'pct', { warehouse: -500, delivery: '2,000', offloading: 'abc' });
  near(neg.totals.expenses, 2000);
  near(neg.totals.totalCost, 299000);
  near(neg.totals.profit, 11660);

  // a single number is accepted as a lump sum, and omitted expenses mean zero
  const lump = Calc.calcAll(items, 18, 'pct', 1500);
  near(lump.totals.expenses, 1500);
  near(lump.totals.profit, 12160);
  const none = Calc.calcAll(items, 18);
  near(none.totals.expenses, 0);
  near(none.totals.totalCost, 297000);
  near(none.totals.profit, 13660);

  // expenses can turn a profit into a loss
  const loss = Calc.calcAll(items, 18, 'pct', { warehouse: 50000 });
  near(loss.totals.expenses, 50000);
  near(loss.totals.profit, -36340);
  near(loss.totals.markupPct, (-36340 / 347000) * 100);
});

test('loss case: cost above net sale gives negative profit and negative GST payable', () => {
  const r = Calc.calcItem({ cost: 120, sell: 100, discount: 0 }, 18);
  near(r.netSale, 100);
  near(r.gstValue, 18);
  near(r.inputGst, 21.60);
  near(r.profit, -20);
  near(r.gstPayable, -3.60);
  near(r.marginPct, -20);
  near(r.markupPct, (-20 / 120) * 100);
});

test('discount amount mode: flat Rs discount is clamped to the sale price', () => {
  const r1 = Calc.calcItem({ cost: 80, sell: 100, discount: 10 }, 18, 'amt');
  near(r1.discountAmount, 10);
  near(r1.netSale, 90);
  near(r1.gstValue, 16.20);
  near(r1.netAmount, 106.20);
  near(r1.profit, 10);
  near(r1.discountPct, 10);

  const r2 = Calc.calcItem({ cost: 80, sell: 100, discount: 500 }, 18, 'amt');
  near(r2.discountAmount, 100);
  near(r2.netSale, 0);
  near(r2.gstValue, 0);
  near(r2.netAmount, 0);
  near(r2.profit, -80);
});

test('values are clamped: negative cost/sale -> 0, discount > 100 -> 100, GST > 100 -> 100', () => {
  const r = Calc.calcItem({ cost: -50, sell: -10, discount: 150 }, 150);
  assert.equal(r.cost, 0);
  assert.equal(r.sell, 0);
  near(r.discountAmount, 0);

  const r2 = Calc.calcItem({ cost: 100, sell: 200, discount: 150 }, 150);
  near(r2.discountPct, 100);
  near(r2.discountAmount, 200);
  near(r2.gstValue, 0);
  near(r2.inputGst, 100);
  near(r2.gstPayable, -100);
});

test('strings with commas, spaces and junk are handled safely', () => {
  const r = Calc.calcItem({ cost: ' 95,000 ', sell: '100,000.50', discount: ' 2.5 ' }, ' 18 ');
  near(r.cost, 95000);
  near(r.sell, 100000.5);
  near(r.discountAmount, 2500.0125);
  near(r.netSale, 97500.4875);
  near(r.gstValue, 17550.08775);

  const junk = Calc.calcItem({ cost: 'abc', sell: null, discount: undefined }, 18);
  assert.equal(junk.cost, 0);
  assert.equal(junk.sell, 0);
  assert.equal(junk.discountAmount, 0);
});

test('empty list returns zeroed totals without NaN', () => {
  const { rows, totals } = Calc.calcAll([], 18);
  assert.equal(rows.length, 0);
  assert.equal(totals.netAmount, 0);
  assert.equal(totals.profit, 0);
  assert.equal(totals.marginPct, 0);
  assert.equal(totals.markupPct, 0);
  assert.equal(totals.cashDifference, 0);

  const notArray = Calc.calcAll(null, 18);
  assert.equal(notArray.rows.length, 0);
  assert.equal(notArray.totals.gstValue, 0);
});

test('zero GST gives no GST value and no input GST', () => {
  const r = Calc.calcItem({ cost: 95, sell: 100, discount: 2 }, 0);
  near(r.netSale, 98);
  near(r.gstValue, 0);
  near(r.netAmount, 98);
  near(r.inputGst, 0);
  near(r.gstPayable, 0);
  near(r.profit, 3);
});

test('formatters: money, number, percent, rate', () => {
  assert.equal(Calc.formatMoney(13660), 'Rs 13,660.00');
  assert.equal(Calc.formatMoney(366578.8), 'Rs 366,578.80');
  assert.equal(Calc.formatMoney(-3.6), '-Rs 3.60');
  assert.equal(Calc.formatMoney(-0.001), 'Rs 0.00');
  assert.equal(Calc.formatNumber(1234.5), '1,234.50');
  assert.equal(Calc.formatNumber(1234.5, 0), '1,235');
  assert.equal(Calc.formatQty(12.5), '12.5');
  assert.equal(Calc.formatQty(1000), '1,000');
  assert.equal(Calc.formatQty(2.3456), '2.346');
  assert.equal(Calc.formatQty(0), '0');
  assert.equal(Calc.formatQty(-0.0001), '0');
  assert.equal(Calc.formatQty('bad'), '0');
  assert.equal(Calc.formatPct(4.397090066310436), '4.40%');
  assert.equal(Calc.formatPct(0), '0.00%');
  assert.equal(Calc.formatPct('bad'), '0.00%');
  assert.equal(Calc.formatRate(18), '18%');
  assert.equal(Calc.formatRate('18'), '18%');
  assert.equal(Calc.formatRate('12.5'), '12.5%');
  assert.equal(Calc.formatRate(''), '0%');
});

test('amountInWords: rupees, lakh/crore grouping and paisa', () => {
  assert.equal(Calc.amountInWords(0), 'Rupees Zero Only');
  assert.equal(Calc.amountInWords(115640), 'Rupees One Lakh Fifteen Thousand Six Hundred Forty Only');
  assert.equal(Calc.amountInWords(366578.8), 'Rupees Three Lakh Sixty-Six Thousand Five Hundred Seventy-Eight and Eighty Paisa Only');
  assert.equal(Calc.amountInWords(13660), 'Rupees Thirteen Thousand Six Hundred Sixty Only');
  assert.equal(Calc.amountInWords(100), 'Rupees One Hundred Only');
  assert.equal(Calc.amountInWords(10000000), 'Rupees One Crore Only');
  assert.equal(Calc.amountInWords(12345678.05), 'Rupees One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight and Five Paisa Only');
  assert.equal(Calc.amountInWords(-50), 'Rupees Zero Only');
});
