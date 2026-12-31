/**
 * Qué anuncio de Meta trajo a la persona, para que Hotmart lo muestre en cada venta.
 *
 * Los anuncios llegan con `?utm_source=meta&…&utm_content=corto-aire#tu-agudo-en-21-dias`.
 * Hotmart no ve esa marca: hay que pasársela en el enlace de pago como `sck=meta|corto-aire`.
 *
 * - Se recuerda 7 días en este navegador, para quien vuelve más tarde. Si entra por otro
 *   anuncio, manda el último.
 * - Los correos de la secuencia llegan con `utm_source=correo` y salen como `correo|dia-7` (30/12).
 * - Reglas de Hotmart para `sck`: 30 caracteres como máximo y sin guion bajo.
 * - Nada de esto puede impedir una compra: si algo falla, el enlace sale sin marca.
 */

const CLAVE = 'origenAnuncio';
const VENTANA_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_SCK = 30;

// Respaldo si el navegador no deja guardar: sirve mientras la página siga abierta.
let enMemoria: string | null = null;

// `valor` se guarda entero, con su fuente. Lo guardado antes del 30/12 venía sin ella y era de Meta.
const conFuente = (valor: string) => (/^(meta|correo)\|/.test(valor) ? valor : `meta|${valor}`);

function limpiar(valor: unknown, largo: number): string {
  if (typeof valor !== 'string') return '';
  return valor
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '')
    .slice(0, largo)
    .replace(/-+$/, '');
}

/** Lee la marca de la dirección y la guarda. Se llama una vez, antes de dibujar la página. */
export function registrarOrigen(): void {
  const params = new URLSearchParams(window.location.search);
  const fuente = (params.get('utm_source') || 'meta').toLowerCase();
  if (fuente !== 'meta' && fuente !== 'correo') return;

  const contenido = limpiar(params.get('utm_content'), MAX_SCK - fuente.length - 1);
  if (!contenido) return;
  const valor = `${fuente}|${contenido}`;

  enMemoria = valor;
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ valor, cuando: Date.now() }));
  } catch {
    /* Sin almacenamiento queda `enMemoria`. */
  }
}

function origenVigente(): string {
  if (enMemoria) return enMemoria;
  try {
    const { valor, cuando } = JSON.parse(localStorage.getItem(CLAVE) || '{}');
    if (typeof cuando !== 'number' || Math.abs(Date.now() - cuando) > VENTANA_MS) return '';
    return typeof valor === 'string' && valor ? conFuente(valor).slice(0, MAX_SCK) : '';
  } catch {
    return '';
  }
}

/** El enlace de pago con la marca del anuncio, o tal cual si la persona no vino de uno. */
export function conOrigen(url: string): string {
  const valor = origenVigente();
  if (!valor) return url;
  return `${url}${url.includes('?') ? '&' : '?'}sck=${encodeURIComponent(valor)}`;
}
