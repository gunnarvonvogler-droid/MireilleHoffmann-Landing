/// <reference types="vite/client" />

interface Window {
  fbq?: (...args: unknown[]) => void;
}

/** La pone vite.config.ts: true si hay algún artículo publicado. */
declare const __HAY_ARTICULOS__: boolean;
