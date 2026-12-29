/**
 * Comprueba la dirección propia de la venta, el enlace viejo y la sección de la portada.
 *   BASE=http://localhost:4179 CAPTURAS=/ruta node scripts/verificar-venta.mjs
 * El píxel de Meta va bloqueado y nunca se abre Hotmart.
 */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:3000';
const CAPTURAS = process.env.CAPTURAS;
const RUTA = '/tu-agudo-en-21-dias/';
const H1 = 'Imagina llegar al agudo';
let fallos = 0;
const check = (nombre, ok, detalle = '') => {
  if (!ok) fallos++;
  console.log(`${ok ? '✅' : '❌'}  ${nombre} ${detalle}`);
};
const nav = await chromium.launch();

for (const [ruta, texto] of [['/', 'Ver el programa'], [RUTA, H1]]) {
  const html = await (await fetch(BASE + ruta)).text();
  check(`el HTML de ${ruta} trae el texto`, html.includes(texto));
}

for (const width of [390, 1440]) {
  const ctx = await nav.newContext({ viewport: { width, height: 900 } });
  await ctx.route(/facebook\.(com|net)/, (r) => r.abort());
  await ctx.addInitScript(() => { window.fbq = () => {}; });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errores.push(m.text()));
  const url = () => page.evaluate(() => location.pathname + location.search + location.hash);
  const enVenta = () => page.getByRole('heading', { name: H1 }).waitFor({ timeout: 5000 }).then(() => true, () => false);
  const enPortada = () => page.locator('#tu-agudo').waitFor({ timeout: 5000 }).then(() => true, () => false);
  const sinDesborde = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

  await page.goto(BASE + '/');
  check(`${width}: portada`, await enPortada() && await sinDesborde());
  const seccion = page.locator('#tu-agudo');
  await seccion.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  if (CAPTURAS) await seccion.screenshot({ path: `${CAPTURAS}/seccion-${width}.png` });
  await seccion.getByRole('link').click();
  check(`${width}: el botón lleva a la venta`, await enVenta() && (await url()) === RUTA, await url());
  await page.goBack();
  check(`${width}: atrás vuelve a la portada`, await enPortada() && (await url()) === '/', await url());

  await page.goto(BASE + RUTA);
  check(`${width}: entrada directa`, await enVenta() && await sinDesborde());
  await page.waitForTimeout(900);
  if (CAPTURAS) await page.screenshot({ path: `${CAPTURAS}/venta-${width}.png` });
  await page.getByRole('banner').getByRole('link').click();
  check(`${width}: el logo vuelve a la portada`, await enPortada() && (await url()) === '/', await url());

  await page.goto('about:blank');
  await page.goto(BASE + '/?utm_source=meta&utm_content=corto-aire#tu-agudo-en-21-dias');
  check(`${width}: enlace viejo del anuncio`, await enVenta() && (await url()) === RUTA + '?utm_source=meta&utm_content=corto-aire', await url());

  for (const h of ['guia-cantantes', 'guia-oradores', 'gracias-cantantes', 'contact', 'apply', 'privacidad', 'taller-gratis']) {
    await page.goto('about:blank');
    await page.goto(`${BASE}/#${h}`);
    await page.waitForTimeout(700);
    const ok = (await url()) === `/#${h}` && !(await page.locator('#tu-agudo').count()) && (await page.locator('main').innerText()).length > 50;
    check(`${width}: #${h} sigue abriendo`, ok);
  }
  await page.goto(`${BASE}/#gracias-cantantes`);
  await page.getByRole('link', { name: 'Ver el programa' }).click();
  check(`${width}: página de gracias → venta`, await enVenta() && (await url()) === RUTA, await url());
  check(`${width}: sin errores`, !errores.length, errores.join(' | '));
  await ctx.close();
}
await nav.close();
console.log(fallos ? `\n${fallos} fallos` : '\nTodo bien');
process.exit(fallos ? 1 : 0);
