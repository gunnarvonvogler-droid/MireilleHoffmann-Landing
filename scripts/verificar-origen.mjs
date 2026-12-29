/**
 * Comprueba que los botones de compra llevan a Hotmart la marca del anuncio (sck).
 *   BASE=http://localhost:4179 node scripts/verificar-origen.mjs
 * El píxel de Meta va bloqueado y nunca se abre Hotmart: no cuenta como visita ni como compra.
 */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:3000';
const VENTA = '#tu-agudo-en-21-dias';
const LIMPIO = 'https://pay.hotmart.com/L107563626F';
const ad = (c, s = 'meta') => `/?utm_source=${s}&utm_medium=paid&utm_campaign=agudo21-b1&utm_content=${c}`;
let fallos = 0;
const nav = await chromium.launch();

async function contexto(init) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/facebook\.(com|net)/, (r) => r.abort());
  await ctx.addInitScript(() => { window.fbq = () => {}; });
  if (init) await ctx.addInitScript(init);
  return ctx;
}
async function enlaces(ctx, ruta) {
  const page = await ctx.newPage();
  await page.goto(BASE + ruta, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('a[href*="pay.hotmart.com"]', { state: 'attached' });
  return { page, urls: await page.$$eval('a[href*="pay.hotmart.com"]', (as) => as.map((a) => a.href)) };
}
function check(nombre, urls, esperado) {
  const ok = urls.length >= 5 && urls.every((u) => esperado === null
    ? u === LIMPIO
    : u.startsWith(LIMPIO + '?') && new URL(u).searchParams.get('sck') === esperado);
  if (!ok) fallos++;
  console.log(`${ok ? '✅' : '❌'}  ${nombre} (${urls.length} botones) ${urls[0]}`);
}

for (const c of ['corto-aire', 'corto-elasticos', 'corto-alto']) {
  const ctx = await contexto();
  check(c, (await enlaces(ctx, ad(c) + VENTA)).urls, `meta|${c}`);
  check(`${c}, vuelve sin marca`, (await enlaces(ctx, '/' + VENTA)).urls, `meta|${c}`);
}
{
  const ctx = await contexto();
  check('visita sin anuncio', (await enlaces(ctx, '/' + VENTA)).urls, null);
  check('otro origen no se marca como Meta', (await enlaces(ctx, ad('dia-3', 'email') + VENTA)).urls, null);
}
{
  const ctx = await contexto();
  await enlaces(ctx, ad('corto-aire') + VENTA);
  const { page, urls } = await enlaces(ctx, ad('corto-alto') + VENTA);
  check('manda el último anuncio', urls, 'meta|corto-alto');
  const envejecer = (dias) => page.evaluate((d) => localStorage.setItem('origenAnuncio',
    JSON.stringify({ valor: 'corto-alto', cuando: Date.now() - d * 86400000 })), dias);
  await envejecer(6);
  check('a los 6 días sigue', (await enlaces(ctx, '/' + VENTA)).urls, 'meta|corto-alto');
  await envejecer(8);
  check('a los 8 días caduca', (await enlaces(ctx, '/' + VENTA)).urls, null);
  await page.evaluate(() => localStorage.setItem('origenAnuncio', 'roto{'));
  check('dato guardado corrupto', (await enlaces(ctx, '/' + VENTA)).urls, null);
}
{
  const ctx = await contexto(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });
  });
  check('navegador que no deja guardar', (await enlaces(ctx, ad('corto-aire') + VENTA)).urls, 'meta|corto-aire');
}
{
  const ctx = await contexto();
  check('guion bajo y largo máximo', (await enlaces(ctx, ad('corto_aire_version_larguisima_2') + VENTA)).urls, 'meta|corto-aire-version-largui');
}
await nav.close();
console.log(fallos ? `\n${fallos} fallos` : '\nTodo bien');
process.exit(fallos ? 1 : 0);
