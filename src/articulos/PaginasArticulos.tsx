import React from 'react';
import { ArrowRight } from 'lucide-react';
import isotipo from '../assets/isotipo.svg';

// Páginas de artículos (Gunnar, 28/12). Son HTML puro, sin React en el navegador: las escribe
// scripts/prerender.mjs a partir de contenido/articulos/*.md. Por eso aquí todo son enlaces.
export interface Articulo {
  slug: string;
  titulo: string;
  descripcion: string;
  tema: string;
  fecha: string;
  imagen: string;
  imagenAlt: string;
  validado: boolean;
  minutos: number;
  html: string;
}

const fechaLarga = (iso: string) =>
  new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

function Marco({ children, borrador }: { children: React.ReactNode; borrador: boolean }) {
  const enlace = 'font-sans text-xs uppercase tracking-widest font-semibold transition-colors hover:text-secondary whitespace-nowrap';
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {borrador && (
        <p className="bg-secondary text-white text-center font-sans text-sm font-bold py-2 px-4">
          Borrador: falta la validación de Mireille. No está publicado.
        </p>
      )}
      <header className="max-w-7xl w-full mx-auto px-6 md:px-16 py-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-outline-variant/60">
        <a href="/" className="flex items-center gap-2.5 md:gap-3">
          <img src={isotipo} alt="" className="w-8 h-8 md:w-9 md:h-9 flex-none" />
          <span className="font-display text-2xl md:text-3xl font-bold tracking-tight text-primary whitespace-nowrap">Mireille Hoffmann</span>
        </a>
        <nav className="flex flex-wrap items-center gap-x-7 gap-y-2" aria-label="Principal">
          <a href="/articulos/" className={`${enlace} text-secondary`}>Artículos</a>
          <a href="/tu-agudo-en-21-dias/" className={`${enlace} text-on-surface-variant`}>Tu agudo en 21 días</a>
          <a href="/#contact" className={`${enlace} text-on-surface-variant`}>Contacto</a>
        </nav>
      </header>
      <main className="flex-grow">{children}</main>
      <footer className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-6 md:px-16 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-sans text-sm text-primary-fixed-dim">
          <a href="/" className="font-display text-xl font-bold text-white">Mireille Hoffmann</a>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="https://wa.me/50366801471" className="hover:text-secondary">WhatsApp</a>
            <a href="/#privacidad" className="hover:text-secondary">Política de privacidad</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PaginaIndice({ articulos }: { articulos: Articulo[] }) {
  return (
    <Marco borrador={articulos.some((a) => !a.validado)}>
      <div className="max-w-7xl mx-auto px-6 md:px-16 pt-16 md:pt-24 pb-20 md:pb-32">
        <h1 className="font-display text-5xl md:text-7xl font-bold text-primary mb-6">Artículos</h1>
        <p className="font-serif text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-2xl mb-14 md:mb-20">
          Respuestas a lo que más me preguntan mis alumnos sobre cantar, con ejercicios para probar en tu casa.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {articulos.map((a) => (
            <li key={a.slug}>
              <a href={`/articulos/${a.slug}/`} className="group block">
                <img src={a.imagen} alt={a.imagenAlt} className="w-full aspect-[16/10] object-cover object-[50%_25%] rounded-xl mb-5" />
                <span className="flex justify-between gap-4 font-sans text-sm text-on-surface-variant mb-2">
                  <span className="font-semibold text-secondary">{a.tema}</span>
                  <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time>
                </span>
                <h2 className="font-display text-2xl font-bold text-primary leading-snug mb-3 group-hover:text-secondary transition-colors">{a.titulo}</h2>
                <p className="font-serif text-base text-on-surface-variant leading-relaxed line-clamp-3 mb-4">{a.descripcion}</p>
                <span className="font-sans text-sm font-bold text-primary inline-flex items-center gap-2 group-hover:gap-3 transition-all">
                  Leer el artículo <ArrowRight size={14} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Marco>
  );
}

export function PaginaArticulo({ articulo: a }: { articulo: Articulo }) {
  return (
    <Marco borrador={!a.validado}>
      <article className="px-6 pt-12 md:pt-20 pb-20 md:pb-28">
        <header className="max-w-3xl mx-auto mb-10 md:mb-14">
          <a href="/articulos/" className="font-sans text-sm font-semibold text-secondary hover:underline">← Todos los artículos</a>
          <h1 className="font-display text-4xl md:text-6xl font-bold text-primary leading-[1.08] mt-6 mb-6 text-balance">{a.titulo}</h1>
          <p className="font-sans text-sm text-on-surface-variant">
            Por Mireille Hoffmann · <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time> · {a.minutos} min de lectura
          </p>
        </header>
        <img src={a.imagen} alt={a.imagenAlt} className="w-full max-w-3xl mx-auto aspect-[16/10] object-cover object-[50%_25%] rounded-2xl mb-12 md:mb-16" />
        <div className="articulo max-w-[42rem] mx-auto" dangerouslySetInnerHTML={{ __html: a.html }} />

        <aside className="max-w-3xl mx-auto mt-16 md:mt-20 bg-primary text-white rounded-2xl p-8 md:p-12">
          <h2 className="font-display text-3xl font-bold text-white mb-4">¿Quieres que escuche tu voz?</h2>
          <p className="font-serif text-lg text-white/85 leading-relaxed mb-8">
            En <strong className="text-white">Tu agudo en 21 días</strong> practicas de diez a quince minutos por día y tres veces me mandas un audio por WhatsApp. Lo escucho yo y te digo qué corregir. Cuesta US$37, con 7 días de garantía.
          </p>
          {/* Textual de Superprof (vault: "Testimonios - Superprof"). Es de sus talleres, no del programa: la firma lo dice (Gunnar, 29/12). */}
          <figure className="border-l-2 border-secondary pl-5 md:pl-6 mb-8">
            <blockquote className="font-serif text-base md:text-lg italic text-white/85 leading-relaxed">
              «Desde el inicio sus ejercicios y explicaciones fueron didácticos, se entendían super bien y me ayudaron a mejorar muchísimo con el canto. Es súper paciente y siempre está de buen humor.»
            </blockquote>
            <figcaption className="font-sans text-sm font-semibold text-white mt-3">Andrea, alumna de sus talleres</figcaption>
          </figure>
          <div className="flex flex-col sm:flex-row sm:items-center gap-x-8 gap-y-5">
            <a href="/tu-agudo-en-21-dias/" className="bg-secondary text-white font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2.5">
              Ver el programa <ArrowRight size={14} />
            </a>
            <a href="/#guia-cantantes" className="font-sans text-sm font-semibold text-white underline underline-offset-4 text-center">
              O empieza con la guía gratis de 7 días
            </a>
          </div>
        </aside>
      </article>
    </Marco>
  );
}
