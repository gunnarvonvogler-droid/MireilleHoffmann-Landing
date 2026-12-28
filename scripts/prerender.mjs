/**
 * Segundo paso de `npm run build`: escribe el texto de la portada y de la página de venta dentro
 * de su HTML, y le da a la venta dirección, título y descripción propios
 * (dist/tu-agudo-en-21-dias/index.html). Google ignora lo que va después de un `#`.
 * En el navegador, React vuelve a dibujar la página encima, como siempre.
 */
import { build } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const SITIO = 'https://mireillehoffmann.com';
const VENTA = `${SITIO}/tu-agudo-en-21-dias/`;

await build({
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: 'build/ssr', copyPublicDir: false, emptyOutDir: true },
});
const { render } = await import(pathToFileURL(path.resolve('build/ssr/entry-server.js')).href);
const base = await readFile('dist/index.html', 'utf8');

// Si index.html cambia y algo deja de encajar, el build falla en vez de publicar a medias.
function cambiar(html, patron, nuevo) {
  if (!patron.test(html)) throw new Error(`prerender: no encontré ${patron}`);
  return html.replace(patron, () => nuevo);
}
const conTexto = (html, screen) =>
  cambiar(html, /<div id="root"><\/div>/, `<div id="root">${render(screen)}</div>`);

const titulo = 'Cómo cantar agudos sin forzar | Tu agudo en 21 días';
const descripcion =
  '¿Te arde la garganta al cantar agudos? Programa online de 21 días con Mireille Hoffmann: ejercicios de 10 a 15 minutos por día y tres correcciones de tu voz por WhatsApp.';
const imagen = `${SITIO}/portada/mimi-cantando.jpg`;
const producto = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Tu agudo en 21 días',
  description: descripcion,
  image: imagen,
  brand: { '@type': 'Brand', name: 'Mireille Hoffmann Vocal Studio' },
  offers: {
    '@type': 'Offer',
    price: '37.00',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: VENTA,
  },
};

let venta = cambiar(base, /<title>[^<]*<\/title>/, `<title>${titulo}</title>`);
venta = cambiar(venta, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${VENTA}" />`);
for (const [atributo, nombre, valor] of [
  ['name', 'description', descripcion],
  ['property', 'og:title', titulo],
  ['property', 'og:description', descripcion],
  ['property', 'og:url', VENTA],
  ['property', 'og:image', imagen],
  ['name', 'twitter:title', titulo],
  ['name', 'twitter:description', descripcion],
  ['name', 'twitter:image', imagen],
]) {
  venta = cambiar(venta, new RegExp(`<meta ${atributo}="${nombre}"[^>]*>`), `<meta ${atributo}="${nombre}" content="${valor}" />`);
}
venta = cambiar(venta, /<\/head>/, `  <script type="application/ld+json">${JSON.stringify(producto)}</script>\n  </head>`);

await mkdir('dist/tu-agudo-en-21-dias', { recursive: true });
await writeFile('dist/tu-agudo-en-21-dias/index.html', conTexto(venta, 'venta-agudos'));
await writeFile('dist/index.html', conTexto(base, 'home'));
console.log('prerender: portada y tu-agudo-en-21-dias/ listas');
