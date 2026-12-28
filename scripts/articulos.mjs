/**
 * Lee contenido/articulos/*.md. Un artículo sale publicado solo si dice `validado: si`, y eso se
 * escribe cuando Mireille lo aprueba (Gunnar, 28/12). Para ver los borradores en la computadora:
 *   BORRADORES=1 npm run build     (nunca subir ese dist)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { marked } from 'marked';

const DIR = 'contenido/articulos';
const CAMPOS = ['titulo', 'descripcion', 'tema', 'fecha', 'imagen', 'imagenAlt', 'validado'];
const escapar = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export const conBorradores = process.env.BORRADORES === '1';

export function leerArticulos() {
  if (!existsSync(DIR)) return [];
  return readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const partes = readFileSync(`${DIR}/${f}`, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!partes) throw new Error(`${f}: falta la cabecera entre ---`);
      const datos = Object.fromEntries(partes[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
      for (const c of CAMPOS) if (!datos[c]) throw new Error(`${f}: falta «${c}»`);
      if (!existsSync(`public${datos.imagen}`)) throw new Error(`${f}: no existe la imagen ${datos.imagen}`);
      // `:::video clip | título` pone un clip de public/programa/clips.
      const cuerpo = partes[2].replace(/^:::video (\S+) \| (.+)$/gm, (_, clip, titulo) => {
        if (!existsSync(`public/programa/clips/${clip}.mp4`)) throw new Error(`${f}: no existe el clip ${clip}`);
        const t = escapar(titulo);
        return `<figure><video src="/programa/clips/${clip}.mp4" poster="/programa/clips/${clip}.jpg" controls playsinline preload="none" aria-label="Mireille Hoffmann enseña: ${t}"></video><figcaption>${t}</figcaption></figure>`;
      });
      return {
        ...datos,
        slug: f.replace(/\.md$/, ''),
        validado: datos.validado === 'si',
        minutos: Math.max(1, Math.round(partes[2].split(/\s+/).length / 200)),
        html: marked.parse(cuerpo),
      };
    })
    .filter((a) => a.validado || conBorradores)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}
