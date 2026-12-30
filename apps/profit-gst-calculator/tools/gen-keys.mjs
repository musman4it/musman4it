/* One-time key generation (developer machine only — NEVER deploy this folder).
 * Run ONLY once: node tools/gen-keys.mjs
 * Creates tools/pro-signing-key.json (private — keep offline) and prints the
 * public JWK to paste into index.html as PRO_PUBLIC_KEY.
 * Re-running invalidates every activation code already sold, so don't run it again.
 */
import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const privatePath = path.join(dir, 'pro-signing-key.json');

if (existsSync(privatePath) && !process.argv.includes('--force')) {
  console.error('tools/pro-signing-key.json already exists. Refusing to overwrite (would invalidate sold codes). Use --force only if you really mean it.');
  process.exit(1);
}

const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const privateJwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);

writeFileSync(privatePath, JSON.stringify(privateJwk, null, 2) + '\n', 'utf8');
const publicClean = { kty: publicJwk.kty, crv: publicJwk.crv, x: publicJwk.x, y: publicJwk.y };
console.log('Saved private key to tools/pro-signing-key.json (NEVER publish or deploy).');
console.log('Embed this public key in index.html:');
console.log(JSON.stringify(publicClean));
