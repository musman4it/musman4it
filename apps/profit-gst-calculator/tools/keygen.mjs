/* Issue a Pro activation code after receiving the one-time payment.
 * Developer machine only — this folder is excluded from deploy by .assetsignore.
 *
 * Usage:
 *   node tools/keygen.mjs "Customer Name" ["ORDER-ID"]
 *
 * Paste the printed PRO1... code to the buyer (email / WhatsApp).
 * Buyers enter the code once in the app — it works forever on their device.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const privatePath = path.join(dir, 'pro-signing-key.json');
const licensesPath = path.join(dir, 'licenses.json');

function b64url(bytes) {
  return Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const name = (process.argv[2] || '').trim();
let orderId = (process.argv[3] || '').trim();
if (!name) {
  console.error('Usage: node tools/keygen.mjs "Customer Name" ["ORDER-ID"]');
  process.exit(1);
}
if (!existsSync(privatePath)) {
  console.error('Missing tools/pro-signing-key.json. Run: node tools/gen-keys.mjs');
  process.exit(1);
}

const now = new Date();
const issued = now.toISOString().slice(0, 10);
if (!orderId) {
  orderId = 'USM-' + issued.replace(/-/g, '') + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
}

const payload = { v: 1, plan: 'pro', id: orderId, name: name, issued: issued };
const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
const privateJwk = JSON.parse(readFileSync(privatePath, 'utf8'));
const key = await crypto.subtle.importKey('jwk', privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
const signature = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, payloadBytes));
const code = 'PRO1.' + b64url(payloadBytes) + '.' + b64url(signature);

let licenses = [];
if (existsSync(licensesPath)) {
  try {
    const raw = JSON.parse(readFileSync(licensesPath, 'utf8'));
    if (Array.isArray(raw)) licenses = raw;
  } catch (e) {
    console.error('Warning: could not parse existing licenses.json; starting a new list for this record.');
  }
}
licenses.push({ id: orderId, name: name, issued: issued, issuedAt: now.toISOString(), code: code });
writeFileSync(licensesPath, JSON.stringify(licenses, null, 2) + '\n', 'utf8');

console.log('Customer : ' + name);
console.log('Order ID : ' + orderId);
console.log('Issued   : ' + issued);
console.log('');
console.log('Activation code (send this whole line to the buyer):');
console.log(code);
console.log('');
console.log('Saved to tools/licenses.json');
