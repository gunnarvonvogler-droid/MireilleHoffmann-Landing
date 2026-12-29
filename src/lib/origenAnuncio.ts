/**
 * Qué anuncio de Meta trajo a la persona, para que Hotmart lo muestre en cada venta.
 *
 * Los anuncios llegan con `?utm_source=meta&…&utm_content=corto-aire#tu-agudo-en-21-dias`.
 * Hotmart no ve esa marca: hay que pasársela en el enlace de pago como `sck=meta|corto-aire`.
 *
 * - Se recuerda 7 días en este navegador, para quien vuelve más tarde. Si entra por otro
 *   anuncio, manda el último.
 * - Reglas de Hotmart para `sck`: 30 caracteres como máximo y sin guion bajo.
 * - Nada de esto puede impedir una compra: si algo falla, el enlace sale sin marca.
 */

const CLAVE = 'origenAnuncio';
const VENTANA_MS = 7 * 24 * 60 * 60 * 1000;
const PREFIJO = 'meta|';
const MAX_SCK = 30;

// Respaldo si el navegador no deja guardar: sirve mientras la página siga abierta.
let enMemoria: string | null = null;

function limpiar(valor: unknown): string {
  if (typeof valor !== 'string') return '';
  return valor
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '')
    .slice(0, MAX_SCK - PREFIJO.length)
    .replace(/-+$/, '');
}

/** Lee la marca de la dirección y la guarda. Se llama una vez, antes de dibujar la página. */
export function registrarOrigen(): void {
  const params = new URLSearchParams(window.location.search);
  // Un enlace marcado de otro origen (un correo, por ejemplo) no se anota como Meta.
  const fuente = params.get('utm_source');
  if (fuente && fuente.toLowerCase() !== 'meta') return;

  const valor = limpiar(params.get('utm_content'));
  if (!valor) return;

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
    return limpiar(valor);
  } catch {
    return '';
  }
}

/** El enlace de pago con la marca del anuncio, o tal cual si la persona no vino de uno. */
export function conOrigen(url: string): string {
  const valor = origenVigente();
  if (!valor) return url;
  return `${url}${url.includes('?') ? '&' : '?'}sck=${encodeURIComponent(PREFIJO + valor)}`;
}
