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
import { conBorradores, leerArticulos } from './articulos.mjs';

const SITIO = 'https://mireillehoffmann.com';
const VENTA = `${SITIO}/tu-agudo-en-21-dias/`;

await build({
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: 'build/ssr', copyPublicDir: false, emptyOutDir: true },
});
const { render, renderIndice, renderArticulo } = await import(pathToFileURL(path.resolve('build/ssr/entry-server.js')).href);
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

const escapar = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Título, descripción, dirección, imagen y datos estructurados de una página. */
function cabecera({ url, titulo, descripcion, imagen, tipo = 'website', datos }) {
  let html = cambiar(base, /<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`);
  html = cambiar(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
  for (const [atributo, nombre, valor] of [
    ['name', 'description', descripcion],
    ['property', 'og:type', tipo],
    ['property', 'og:title', titulo],
    ['property', 'og:description', descripcion],
    ['property', 'og:url', url],
    ['property', 'og:image', imagen],
    ['name', 'twitter:title', titulo],
    ['name', 'twitter:description', descripcion],
    ['name', 'twitter:image', imagen],
  ]) {
    html = cambiar(html, new RegExp(`<meta ${atributo}="${nombre}"[^>]*>`), `<meta ${atributo}="${nombre}" content="${escapar(valor)}" />`);
  }
  if (!datos) return html;
  const json = JSON.stringify(datos).replace(/</g, '\\u003c');
  return cambiar(html, /<\/head>/, `  <script type="application/ld+json">${json}</script>\n  </head>`);
}
const venta = cabecera({ url: VENTA, titulo, descripcion, imagen, datos: producto });

await mkdir('dist/tu-agudo-en-21-dias', { recursive: true });
await writeFile('dist/tu-agudo-en-21-dias/index.html', conTexto(venta, 'venta-agudos'));
await writeFile('dist/index.html', conTexto(base, 'home'));

// Artículos: HTML puro, sin el programa de la web. Los borradores llevan noindex y solo salen con BORRADORES=1.
const articulos = leerArticulos();
const sinPrograma = (html) => cambiar(html, /<script type="module"[^>]*><\/script>/, '');
async function escribir(ruta, html, cuerpo) {
  let pagina = cambiar(sinPrograma(html), /<div id="root"><\/div>/, cuerpo);
  if (conBorradores) pagina = cambiar(pagina, /<\/head>/, '  <meta name="robots" content="noindex" />\n  </head>');
  await mkdir(`dist${ruta}`, { recursive: true });
  await writeFile(`dist${ruta}index.html`, pagina);
}
if (articulos.length) {
  await escribir('/articulos/', cabecera({
    url: `${SITIO}/articulos/`,
    titulo: 'Artículos sobre canto y técnica vocal | Mireille Hoffmann',
    descripcion: 'Respuestas a lo que más preguntan los alumnos de Mireille Hoffmann sobre cantar: agudos, aire, garganta y potencia, con ejercicios para probar en casa.',
    imagen,
  }), renderIndice(articulos));
  for (const a of articulos) {
    const url = `${SITIO}/articulos/${a.slug}/`;
    await escribir(`/articulos/${a.slug}/`, cabecera({
      url,
      titulo: a.titulo,
      descripcion: a.descripcion,
      imagen: SITIO + a.imagen,
      tipo: 'article',
      datos: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: a.titulo,
        description: a.descripcion,
        image: SITIO + a.imagen,
        datePublished: a.fecha,
        author: { '@type': 'Person', name: 'Mireille Hoffmann', url: `${SITIO}/` },
        mainEntityOfPage: url,
      },
    }), renderArticulo(a));
  }
  const rutas = ['/articulos/', ...articulos.map((a) => `/articulos/${a.slug}/`)];
  const mapa = await readFile('dist/sitemap.xml', 'utf8');
  await writeFile('dist/sitemap.xml', cambiar(mapa, /<\/urlset>/, rutas.map((r) => `  <url>\n    <loc>${SITIO}${r}</loc>\n  </url>\n`).join('') + '</urlset>'));
}
console.log(`prerender: portada, venta y ${articulos.length} artículo(s)${conBorradores ? ' — CON BORRADORES, no subir' : ''}`);
