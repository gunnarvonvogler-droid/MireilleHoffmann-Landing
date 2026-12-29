import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App';
import { Articulo, PaginaArticulo, PaginaIndice } from './articulos/PaginasArticulos';
import { ScreenType } from './types';

/** El HTML de una pantalla, para que los buscadores la lean sin ejecutar nada. Lo usa scripts/prerender.mjs. */
export function render(screen: ScreenType): string {
  return renderToString(<App inicial={screen} />);
}
export const renderIndice = (articulos: Articulo[]) => renderToStaticMarkup(<PaginaIndice articulos={articulos} />);
export const renderArticulo = (articulo: Articulo) => renderToStaticMarkup(<PaginaArticulo articulo={articulo} />);
