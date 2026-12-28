import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import BioMireille from './BioMireille';
import { ArrowRight, Check, Gift, ShieldCheck, Star, X } from 'lucide-react';
import { conOrigen } from '../lib/origenAnuncio';

// Pagina de venta de "Tu agudo en 21 dias" ($37). Decidido el 2026-09-12 (opcion A):
// la venta vive en la web, en la misma marca que la guia gratis, y solo el pago sale
// a Hotmart. El texto es el aprobado por Mimi el 10/09, tal cual, con el masculino
// generico del material publicado. Fuente: "Pagina de Venta - Tu Agudo en 21 Dias" en el vault.
// 2026-09-30, aprobado por Gunnar: titular nuevo (opcion A), el bloque de las correcciones sube
// justo debajo del Bloque 1, dos parrafos que copiaban la guia gratis reescritos, y la linea del
// precio en moneda local bajo cada boton.
const CHECKOUT_URL = 'https://pay.hotmart.com/L107563626F';

const PREGUNTAS = [
  '¿Cómo hago para cantar los agudos?',
  'Me arde la garganta al intentar alcanzar notas altas, ¿qué puedo hacer?',
  '¿Cómo puedo sonar con más potencia sin lastimarme?',
  '¿Cómo hago para usar el diafragma?',
  'Me quedo sin aire al cantar.',
];

// Testimonios: textuales de las recomendaciones de Superprof (vault: "Testimonios - Superprof"),
// solo el nombre de pila (Gunnar, 25/07). Son de sus clases, no del programa: el encabezado lo dice
// (Gunnar, 18/12). La alumna de La Paz no va: nombra CVT, que no se usa como credencial.
const TESTIMONIOS = [
  {
    nombre: 'Yuri Frank',
    cita: 'Aprendí a cuidar mi voz de manera consciente, a respirar correctamente […] algo que realmente marca la diferencia es su seguimiento personalizado durante la semana, acompañando el proceso de práctica tanto de los ejercicios como de las canciones elegidas.',
  },
  {
    nombre: 'Andrea',
    cita: 'Desde el inicio sus ejercicios y explicaciones fueron didácticos, se entendían super bien y me ayudaron a mejorar muchísimo con el canto. Es súper paciente y siempre está de buen humor.',
  },
  {
    nombre: 'Kaydian',
    cita: 'Ella es absolutamente una profesional del canto, aprendí tanto que le guardo un enorme respeto hasta el día de hoy.',
  },
];

// Muestra del material: páginas reales de los PDF del producto (Gunnar, 18/12).
const MUESTRAS = [
  { src: '/programa/muestra-portada.jpg', alt: 'Portada del programa Tu agudo en 21 días', pie: 'El programa: 31 páginas' },
  { src: '/programa/muestra-dia-3.jpg', alt: 'Página del Día 3 del programa: Despertá y controlá tu barriga', pie: 'Un día: el objetivo, el porqué y los ejercicios' },
  { src: '/programa/muestra-cuaderno.jpg', alt: 'Página del cuaderno de práctica: el mapa del cuerpo', pie: 'El cuaderno: 12 páginas para escribir encima' },
];

// Clips del video largo de Mimi "Por qué te cansas al cantar" (Gunnar, 22/12): que se la vea enseñar.
const CLIPS = [
  { id: 'no-te-falta-aire', titulo: 'No te falta aire. Te sobra.', pie: 'La prueba de la pajilla · 1 min' },
  { id: 'tres-elasticos', titulo: 'Tres elásticos, tres energías.', pie: 'Preparar el cuerpo para el agudo · 55 s' },
  { id: 'el-aire-nunca-cambia', titulo: 'El aire nunca cambia. ¿Qué sí cambia?', pie: 'Lo que pide una nota alta · 48 s' },
];

const SEMANAS = [
  {
    nombre: 'Semana 1 · Sentir',
    texto: 'Descubrir dónde está la fuerza que estás poniendo. No podés soltar algo que no sabés que estás agarrando.',
  },
  {
    nombre: 'Semana 2 · Liberar',
    texto: 'Sacarle la presión de encima. El mismo agudo, la mitad del esfuerzo.',
  },
  {
    nombre: 'Semana 3 · Ajustar',
    texto: 'Activar los músculos específicos para el apoyo muscular.',
  },
];

const INCLUYE: { titulo: string; texto: string }[] = [
  {
    titulo: 'El programa de 21 días',
    texto: '31 páginas, 2 o 3 ejercicios por día con el porqué de cada uno y espacio para anotar lo que sentiste. No es una lista de tips: es un orden.',
  },
  {
    titulo: 'El cuaderno de práctica',
    texto: '12 páginas para imprimir y escribir encima: los esquemas del cuerpo, tu diario de los 21 días, la hoja de observaciones y el sitio donde armás tu propia rutina.',
  },
  {
    titulo: 'Mi voz haciendo los ejercicios',
    texto: 'Nueve audios míos, en los días donde más ayuda escuchar cómo suena bien hecho, para que no tengas que adivinarlo leyendo.',
  },
  {
    titulo: 'Tres correcciones de tu voz, hechas por mí',
    texto: 'Me mandás un audio por WhatsApp y te contesto yo, con tu voz puesta. Sin agendar nada y sin esperar a ningún día de la semana. Es lo único acá que un PDF no te puede dar.',
  },
  {
    titulo: 'Tu rutina de mantenimiento de 10 minutos',
    texto: 'Armada por vos, para el Día 22 en adelante.',
  },
  {
    titulo: 'Acceso para siempre',
    texto: 'Se descarga y es tuyo.',
  },
];

// Clic en cualquier botón de compra. InitiateCheckout lo manda el píxel configurado en Hotmart al
// cargar su página de pago; si también saliera de acá, Meta contaría cada intento dos veces: el clic
// va con nombre propio. `ubicacion` dice qué botón fue (titular, promo, barra, que-te-llevas, precio, cierre),
// para comparar el 26/12 cuál vende (Gunnar, 18/12).
function registrarClic(ubicacion: string) {
  window.fbq?.('trackCustom', 'ClicBotonCompra', {
    value: 37,
    currency: 'USD',
    content_name: 'Tu agudo en 21 días',
    ubicacion,
  });
}

function BotonCompra({
  label = 'Empezar mis 21 días — $37',
  claro = false,
  ubicacion,
  compacto = false,
}: {
  label?: string;
  claro?: boolean;
  ubicacion: string;
  compacto?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-3" data-boton-compra>
      <a
        href={conOrigen(CHECKOUT_URL)}
        onClick={() => registrarClic(ubicacion)}
        className={`w-full sm:w-auto font-sans text-xs uppercase tracking-widest font-bold py-4 px-10 rounded-xl flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-md ${
          claro ? 'bg-white text-primary hover:bg-surface' : 'bg-secondary hover:bg-secondary/90 text-white'
        }`}
      >
        <span>{label}</span>
        <ArrowRight size={14} />
      </a>
      {!compacto && <RecordatorioPromo claro={claro} />}
      <p className={`font-serif text-xs flex items-center gap-1.5 ${claro ? 'text-white/70' : 'text-on-surface-variant'}`}>
        <ShieldCheck size={13} /> Pago seguro con Hotmart · 7 días de garantía
      </p>
      <p className={`font-serif text-xs text-center -mt-1.5 ${claro ? 'text-white/60' : 'text-on-surface-variant'}`}>
        US$37 · en la caja lo ves en tu moneda; en México y Chile se suma el IVA
      </p>
    </div>
  );
}

// Promo de Navidad 2026, aprobada por Gunnar el 21/11: $37 + sesion individual de 1 h de regalo
// (valor $55) por comprar hasta el 25/12, usable hasta el 1/04/2027. La franja se apaga sola
// al terminar el 25/12 en hora de El Salvador (UTC-6). Vault: "Promo de Navidad 2026 - plan de venta".
const FIN_PROMO_NAVIDAD = Date.parse('2026-12-26T00:00:00-06:00');
export function promoNavidadActiva(ahora: number = Date.now()) {
  return ahora < FIN_PROMO_NAVIDAD;
}

// Precio de la promo: el valor real del paquete (37 + 55, los dos se venden a ese precio) tachado,
// y lo que se paga, grande. Gunnar, 21/11: "tacha el 92 y que el 37 se vea más grande".
export function PrecioPromo({ claro = false, grande = false }: { claro?: boolean; grande?: boolean }) {
  return (
    <span className="flex items-baseline gap-3 flex-wrap">
      <span className={`font-sans text-xs font-bold uppercase tracking-widest ${claro ? 'text-white/85' : 'text-on-surface-variant'}`}>Pagás solo</span>
      <span className={`font-display font-bold leading-none ${grande ? 'text-6xl md:text-7xl' : 'text-5xl'} ${claro ? 'text-white' : 'text-primary'}`}>US$37</span>
      <span className={`font-display text-2xl md:text-3xl font-semibold line-through decoration-2 ${claro ? 'text-white/70' : 'text-on-surface-variant'}`}>US$92</span>
    </span>
  );
}

// Lo que falta para el fin de la promo, en días, horas y minutos. Se refresca cada 15 s; el fin es
// el mismo instante para todos (25/12 23:59 hora de El Salvador), esté donde esté quien mira.
function useRestante() {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const ms = Math.max(0, FIN_PROMO_NAVIDAD - ahora);
  const min = Math.floor(ms / 60_000);
  return { activa: ms > 0, dias: Math.floor(min / 1440), horas: Math.floor((min % 1440) / 60), minutos: min % 60 };
}

// Cuenta regresiva visible arriba (Gunnar, 18/12: "que se vayan viendo cuántos días, horas y
// minutos quedan de promo"). La fecha es real: la promo termina de verdad el 25/12.
function CuentaRegresiva() {
  const { activa, dias, horas, minutos } = useRestante();
  if (!activa) return null;
  const caja = (n: number, unidad: string) => (
    <span className="flex flex-col items-center bg-white/15 rounded-lg min-w-[3.75rem] px-2 py-1.5">
      <span className="font-display text-2xl sm:text-3xl font-bold leading-none tabular-nums">{String(n).padStart(2, '0')}</span>
      <span className="font-sans text-[0.75rem] uppercase tracking-widest text-white/85 mt-1">{unidad}</span>
    </span>
  );
  return (
    <div className="flex items-center gap-3 flex-wrap" aria-live="off">
      <span className="font-sans text-xs font-bold uppercase tracking-widest text-white/85">Termina en</span>
      <span className="flex gap-2">
        {caja(dias, dias === 1 ? 'día' : 'días')}
        {caja(horas, 'horas')}
        {caja(minutos, 'min')}
      </span>
    </div>
  );
}

// Versión corta para la barra de abajo: "6 d 4 h 35 min".
function RestanteCorto() {
  const { activa, dias, horas, minutos } = useRestante();
  if (!activa) return null;
  return (
    <span className="tabular-nums">
      {dias > 0 && `${dias} d `}
      {horas} h {minutos} min
    </span>
  );
}

function PromoNavidad() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="md:col-span-12 rounded-2xl bg-secondary text-white px-6 py-5 sm:px-8 sm:py-7 text-left shadow-xl md:flex md:items-center md:gap-10"
    >
      <div className="md:shrink-0 space-y-4">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-white/85 flex items-center gap-2">
          <Gift size={16} /> Promo de Navidad · solo hasta el 25 de diciembre
        </p>
        <PrecioPromo claro />
        <CuentaRegresiva />
      </div>
      <div className="mt-4 md:mt-0 md:border-l md:border-white/25 md:pl-10 space-y-5">
        <p className="font-serif text-sm sm:text-base md:text-lg text-white/90 leading-relaxed">
          Si entrás hasta el 25 de diciembre, te regalo <strong className="text-white">una sesión individual de una hora conmigo</strong>, en línea (vale US$55). La usás cuando quieras hasta el 1 de abril.
        </p>
        <div className="md:flex md:justify-start">
          <BotonCompra claro compacto label="Quiero mi promo — $37" ubicacion="promo" />
        </div>
      </div>
    </motion.div>
  );
}

// Barra fija abajo, solo en el móvil (Gunnar, 18/12): aparece cuando no se ve ningún botón de compra
// y desaparece cerca del final de la página, para no tapar el pie.
function BarraCompraMovil() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const botones = new Set<Element>();
    const calcular = () => {
      const pasoArriba = window.scrollY > 300;
      const cercaDelFinal = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 250;
      setVisible(pasoArriba && !cercaDelFinal && botones.size === 0);
    };
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) botones.add(e.target);
        else botones.delete(e.target);
      }
      calcular();
    });
    document.querySelectorAll('[data-boton-compra]').forEach((el) => obs.observe(el));
    window.addEventListener('scroll', calcular, { passive: true });
    calcular();
    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', calcular);
    };
  }, []);
  const promo = promoNavidadActiva();
  return (
    <div
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-primary text-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.18)] flex items-center justify-between gap-3 transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
    >
      <div className="leading-tight">
        <p className="font-display text-xl font-bold">US$37</p>
        <p className="font-sans text-xs text-white/85">
          {promo ? <>+ 1 h de regalo · quedan <RestanteCorto /></> : 'pago único · 7 días de garantía'}
        </p>
      </div>
      <a
        href={conOrigen(CHECKOUT_URL)}
        onClick={() => registrarClic('barra')}
        tabIndex={visible ? 0 : -1}
        className="shrink-0 bg-secondary hover:bg-secondary/90 text-primary font-sans text-xs uppercase tracking-widest font-bold py-3.5 px-5 rounded-xl flex items-center gap-2"
      >
        Comprar <ArrowRight size={14} />
      </a>
    </div>
  );
}

// Recordatorio corto debajo de cada botón de compra mientras dure la promo.
function RecordatorioPromo({ claro = false }: { claro?: boolean }) {
  if (!promoNavidadActiva()) return null;
  return (
    <p className={`font-sans text-xs font-bold uppercase tracking-widest text-center flex items-center gap-1.5 ${claro ? 'text-white' : 'text-secondary'}`}>
      <Gift size={13} /> + 1 h conmigo de regalo si entrás hasta el 25/12
    </p>
  );
}

// Un video a la vez: al darle play a uno se pausan los otros.
function pausarLosOtros(e: React.SyntheticEvent<HTMLVideoElement>) {
  const actual = e.currentTarget;
  document.querySelectorAll('video').forEach((v) => v !== actual && v.pause());
}

export default function SalesPageView() {
  useEffect(() => {
    window.fbq?.('track', 'ViewContent', { value: 37, currency: 'USD', content_name: 'Tu agudo en 21 días' });
  }, []);

  return (
    <div className="w-full bg-surface">
      {/* Titular y bajada */}
      <section className="pt-28 md:pt-36 pb-16 md:pb-24 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-center">
          <div className="md:col-span-7 text-center md:text-left">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block font-serif italic text-lg text-secondary mb-4"
            >
              Programa de 21 días para cantantes
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-primary leading-[1.05] mb-6"
            >
              Imaginá llegar al agudo de tu canción sin que te arda la garganta.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-serif text-lg text-on-surface-variant leading-relaxed mb-10 max-w-xl mx-auto md:mx-0"
            >
              Son 21 días, diez a quince minutos por día, con tu propia canción. Y no practicás a ciegas: tres veces me mandás un audio por WhatsApp, lo escucho yo y te digo qué le pasa a tu voz.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="md:items-start flex md:block justify-center">
              <div className="md:inline-block">
                <BotonCompra ubicacion="titular" />
              </div>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-5"
          >
            <picture>
              <source media="(max-width: 639px)" srcSet="/portada/mimi-cantando-celular.jpg" />
              <img
                src="/portada/mimi-cantando.jpg"
                alt="Mireille Hoffmann cantando en vivo"
                className="w-full max-w-sm mx-auto rounded-2xl vocal-shadow object-cover aspect-[56/59] sm:aspect-[4/5]"
              />
            </picture>
          </motion.div>
        </div>
      </section>

      {/* Video de presentación — Mimi cuenta el programa (24/12) */}
      <section className="pb-16 md:pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-8 text-center">Te cuento cómo funciona</h2>
          <video
            src="/programa/presentacion.mp4"
            poster="/programa/presentacion.jpg"
            controls
            playsInline
            preload="none"
            aria-label="Mireille Hoffmann presenta el programa Tu agudo en 21 días"
            onPlay={pausarLosOtros}
            className="w-full rounded-2xl vocal-shadow bg-primary aspect-video object-cover"
          />
          {/* Mimi cierra con «Empieza aquí abajo»: el botón va justo debajo. */}
          <div className="mt-8 flex justify-center text-center">
            <div>
              <BotonCompra ubicacion="video" />
            </div>
          </div>
        </div>
      </section>

      {/* Clips — Mimi enseñando */}
      <section className="py-16 md:py-24 px-6 bg-surface-container-low">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4 text-center">Probá ahora cómo enseño</h2>
          <p className="font-serif text-lg text-on-surface-variant text-center max-w-xl mx-auto mb-10">
            Tres ideas cortas para probar en tu casa, con tu voz.
          </p>
          <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto snap-x snap-mandatory -mx-6 px-6 md:mx-0 md:px-0 pb-2">
            {CLIPS.map((c) => (
              <figure key={c.id} className="snap-center shrink-0 w-[72%] sm:w-[45%] md:w-auto">
                <video
                  src={`/programa/clips/${c.id}.mp4`}
                  poster={`/programa/clips/${c.id}.jpg`}
                  controls
                  playsInline
                  preload="none"
                  aria-label={`Mireille Hoffmann enseña: ${c.titulo}`}
                  onPlay={pausarLosOtros}
                  className="w-full rounded-xl vocal-shadow bg-primary aspect-[9/16] object-cover"
                />
                <figcaption className="text-center mt-3">
                  <span className="block font-display text-lg font-bold text-primary leading-snug">{c.titulo}</span>
                  <span className="block font-serif text-sm text-on-surface-variant mt-1">{c.pie}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="md:hidden font-sans text-xs uppercase tracking-widest text-on-surface-variant text-center mt-4">Deslizá para ver los tres →</p>
        </div>
      </section>

      {/* Testimonios — de sus clases, dicho de frente */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">Lo que dicen mis alumnas y alumnos</h2>
            <div className="flex items-center justify-center gap-1 mb-4" aria-label="5 de 5 estrellas">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} className="fill-secondary stroke-none" />
              ))}
            </div>
            <p className="font-serif text-base text-on-surface-variant leading-relaxed">
              Son alumnos de mis clases de canto, no del programa, que es nuevo. Siete recomendaciones en mi perfil de Superprof, todas de cinco estrellas.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIOS.map((t) => (
              <figure key={t.nombre} className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-7 vocal-shadow flex flex-col">
                <blockquote className="font-serif text-base text-on-surface-variant leading-relaxed italic flex-1">«{t.cita}»</blockquote>
                <figcaption className="font-sans text-xs font-bold uppercase tracking-widest text-primary mt-5">{t.nombre}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Promo de Navidad: después de ver el resultado, a Mimi y a sus alumnos (Gunnar, 22/12) */}
      {promoNavidadActiva() && (
        <section className="pb-16 md:pb-24 px-6">
          <div className="max-w-5xl mx-auto"><PromoNavidad /></div>
        </section>
      )}

      {/* Bloque 1 — El dolor, en sus palabras */}
      <section className="py-16 md:py-24 px-6 bg-surface-container-low">
        <div className="max-w-xl mx-auto">
          <p className="font-serif text-lg text-on-surface-variant mb-6">
            Estas son las cinco cosas que más me preguntan mis alumnos, textual:
          </p>
          <ul className="space-y-3 mb-8">
            {PREGUNTAS.map((p) => (
              <li
                key={p}
                className="font-display text-xl md:text-2xl text-primary italic bg-surface-container-lowest border border-surface-variant rounded-xl px-5 py-3"
              >
                «{p}»
              </li>
            ))}
          </ul>
          <p className="font-serif text-lg text-primary font-semibold mb-4">
            Las cinco son la misma pregunta. Y ninguna se contesta con "practicá más".
          </p>
          <p className="font-serif text-lg text-on-surface-variant leading-relaxed">
            Tampoco se contesta con otro video ni con otra hoja de ejercicios. El mismo «me arde» puede venir de lugares muy distintos, y leyéndote no puedo saber de dónde viene el tuyo.{' '}
            <strong className="text-primary">Escuchándote, sí.</strong> Ahí está la diferencia entre adivinar qué ejercicio te toca y saberlo.
          </p>
        </div>
      </section>

      {/* Bloque 3 — Lo que lo hace distinto de un curso grabado */}
      <section className="py-16 md:py-24 px-6 bg-primary text-white">
        <div className="max-w-xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-6 text-white">Lo que lo hace distinto de un curso grabado</h2>
          <div className="space-y-5 font-serif text-lg leading-relaxed text-white/85">
            <p>Esta es la parte que ningún PDF puede darte, y es la razón por la que esto no es solo un PDF.</p>
            <p>
              <strong className="text-white">Tres veces durante el programa me mandás un audio tuyo, y yo lo escucho.</strong> Tu voz, y yo. No un formulario ni una respuesta automática.
            </p>
            <p>
              <strong className="text-white">Y te contesto a vos, en privado, por WhatsApp.</strong> Qué escucho en tu voz, qué corregiría, y con qué ejercicio del programa. No tenés que reservarte una hora ni coincidir con nadie: mandás tu audio cuando te toque, y te respondo yo.
            </p>
          </div>
        </div>
      </section>

      {/* Bloque 2 — Qué es esto */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-xl mx-auto text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-5">Qué es esto</h2>
            <p className="font-serif text-lg text-on-surface-variant leading-relaxed">
              <strong className="text-primary">Tu agudo en 21 días</strong> es un programa de tres semanas, no una colección de tips. Tiene un orden, y el orden es lo que lo hace funcionar. Es el mismo que uso con cada alumno que entra a mi estudio:
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
            {SEMANAS.map((s) => (
              <div key={s.nombre} className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-7 vocal-shadow">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3">{s.nombre}</p>
                <p className="font-serif text-base text-on-surface-variant leading-relaxed">{s.texto}</p>
              </div>
            ))}
          </div>
          <div className="max-w-xl mx-auto space-y-4 font-serif text-lg text-on-surface-variant leading-relaxed">
            <p>
              Veintiún días. Diez a quince minutos por día. El programa son 31 páginas, 2 o 3 ejercicios por día con el porqué de cada uno, y viene con un cuaderno aparte de 12 para imprimir y escribir encima.
            </p>
            <p>
              Y el orden termina en un lugar concreto: tu canción. En la última semana llevás todo el trabajo a la frase con el agudo que hoy no te sale.{' '}
              <strong className="text-primary">Y ahí no dependés solo de lo que sentís:</strong> cuando me mandás tu audio, te digo yo qué escucho y con qué ejercicio del programa se trabaja.
            </p>
          </div>
        </div>
      </section>

      {/* Muestra — Así se ve por dentro */}
      <section className="py-16 md:py-24 px-6 bg-surface-container-low">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4 text-center">Así se ve por dentro</h2>
          <p className="font-serif text-lg text-on-surface-variant text-center max-w-xl mx-auto mb-10">
            Tres páginas reales del programa y del cuaderno, tal como te llegan.
          </p>
          <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto snap-x snap-mandatory -mx-6 px-6 md:mx-0 md:px-0 pb-2">
            {MUESTRAS.map((m) => (
              <figure key={m.src} className="snap-center shrink-0 w-[72%] sm:w-[45%] md:w-auto">
                <img
                  src={m.src}
                  alt={m.alt}
                  // Sin lazy: con el servidor lejos, cargar recién al llegar dejaba cajas blancas ~1 s.
                  // Baja prioridad para no frenar la primera pantalla.
                  fetchPriority="low"
                  decoding="async"
                  className="w-full rounded-xl border border-surface-variant vocal-shadow bg-white aspect-[612/792] object-cover"
                />
                <figcaption className="font-serif text-sm text-on-surface-variant text-center mt-3">{m.pie}</figcaption>
              </figure>
            ))}
          </div>
          <p className="md:hidden font-sans text-xs uppercase tracking-widest text-on-surface-variant text-center mt-4">Deslizá para ver las tres →</p>
        </div>
      </section>

      {/* Bloque 4 — Qué te llevás */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-10 text-center">Qué te llevás</h2>
          <ul className="space-y-4 mb-12">
            {promoNavidadActiva() && (
              <li className="flex gap-4 items-start bg-secondary text-white rounded-xl p-5 shadow-lg">
                <span className="w-7 h-7 rounded-full bg-white text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <Gift size={15} />
                </span>
                <p className="font-serif text-base text-white/90 leading-relaxed">
                  <strong className="text-white">Regalo de Navidad: una sesión individual de una hora conmigo</strong> — en línea, en vivo, solo vos y yo. Vale US$55 y te la regalo si entrás hasta el 25 de diciembre. La usás cuando quieras hasta el 1 de abril.
                </p>
              </li>
            )}
            {INCLUYE.map((item) => (
              <li key={item.titulo} className="flex gap-4 items-start bg-surface-container-lowest border border-surface-variant rounded-xl p-5">
                <span className="w-7 h-7 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={15} className="stroke-[2.5px]" />
                </span>
                <p className="font-serif text-base text-on-surface-variant leading-relaxed">
                  <strong className="text-primary">{item.titulo}</strong> — {item.texto}
                </p>
              </li>
            ))}
          </ul>

          {promoNavidadActiva() && (
            <div className="mb-12 rounded-2xl border-2 border-secondary bg-surface-container-lowest p-6 md:p-8">
              <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-5 flex items-center gap-2">
                <Gift size={14} /> Lo que te llevás con la promo de Navidad
              </p>
              <div className="space-y-2 font-serif text-base text-on-surface-variant">
                <p className="flex justify-between gap-4"><span>Tu agudo en 21 días</span><span>US$37</span></p>
                <p className="flex justify-between gap-4"><span>Sesión individual de una hora conmigo</span><span>US$55</span></p>
                <p className="flex justify-between gap-4 border-t border-outline-variant/40 pt-2 text-on-surface-variant"><span>Valor real</span><span className="line-through">US$92</span></p>
              </div>
              <div className="mt-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary mb-1">Hasta el 25 de diciembre pagás</p>
                  <p className="font-display text-5xl font-bold text-secondary leading-none">US$37</p>
                </div>
                <p className="font-serif text-sm text-on-surface-variant max-w-[16rem]">Te ahorrás US$55: la sesión va de regalo.</p>
              </div>
              <div className="mt-7"><BotonCompra label="Quiero mi promo de Navidad — $37" ubicacion="que-te-llevas" /></div>
            </div>
          )}

          <div className="bg-surface-container-high border border-outline-variant/40 rounded-2xl p-7 md:p-9">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-9 h-9 rounded-full bg-secondary text-white flex items-center justify-center shrink-0">
                <Gift size={17} />
              </span>
              <h3 className="font-display text-2xl font-bold text-primary leading-tight">
                Y te regalo la base, para que no tengas que salir a buscarla
              </h3>
            </div>
            <div className="max-w-[68ch] space-y-4 font-serif text-base text-on-surface-variant leading-relaxed">
              <p>
                <strong className="text-primary">La Guía de 7 días — Fundamentos de la Técnica Vocal, 10 páginas, va incluida sin costo.</strong>
              </p>
              <p>
                Te digo por qué, porque no es un gesto simpático. El programa de 21 días se apoya en tres fundamentos —el flujo de aire, el apoyo del transverso y el twang— y te manda a ellos seis veces. Si no los tenés puestos, los agudos se te van a resistir igual y vas a pensar que el método no sirve. Así que en vez de mandarte a conseguirla por tu cuenta, te la doy adentro.
              </p>
              <p>Y si ya la hiciste porque te llegó por correo, mejor todavía: arrancás con el terreno preparado.</p>
              <p>
                Lo único que ponés vos: una pajita, un vaso de agua, una banda elástica, tu teléfono para grabarte, y una canción tuya con un agudo que hoy no te sale.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bloque 5 — Para quién sí y para quién no */}
      <section className="py-16 md:py-24 px-6 bg-surface-container-low">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-7 md:p-8">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-4 flex items-center gap-2">
              <Check size={14} className="stroke-[2.5px]" /> Es para vos si
            </p>
            <p className="font-serif text-base text-on-surface-variant leading-relaxed">
              Cantás — en tu casa, en la iglesia, en un bar, en una banda — y los agudos te cuestan, te arden, o te dejan la garganta raspada al día siguiente.
            </p>
          </div>
          <div className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-7 md:p-8">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-4 flex items-center gap-2">
              <X size={14} className="stroke-[2.5px]" /> No es para vos si
            </p>
            <div className="space-y-4 font-serif text-base text-on-surface-variant leading-relaxed">
              <p>
                Buscás un curso completo de canto desde cero. Esto resuelve un problema, los agudos, y lo resuelve bien; no te enseña a cantar de arriba a abajo. Tampoco son clases semanales conmigo: te escucho y te corrijo tres veces por audio, y el resto lo hacés vos, con el programa y mis audios.
              </p>
              <p>
                Querés resultados sin practicar. Son diez a quince minutos por día durante tres semanas. Es poco, pero hay que hacerlo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bloque 6 — Quién soy: el bloque de la portada, con el texto en primera persona (Gunnar, 23/12) */}
      <BioMireille id="quien-soy">
        <p>
          Soy Mireille Hoffmann. Como cantante, llevo más de veinte años en escenarios de Francia y Latinoamérica. Paralelamente, soy vocal coach certificada en <em>Chant Voix &amp; Corps</em>, en París.
        </p>
        <p>
          Trabajo con cantantes y con gente que usa la voz para vivir. Lo que vas a encontrar acá no lo saqué de un libro: es lo que hago todas las semanas con mis alumnos, ordenado para que puedas hacerlo solo.
        </p>
      </BioMireille>

      {/* Bloque 7 — El precio */}
      <section className="py-16 md:py-24 px-6 bg-surface-container-high">
        <div className="max-w-xl mx-auto bg-surface-container-lowest border border-surface-variant rounded-2xl vocal-shadow p-8 md:p-12 text-center">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3">El precio</p>
          {promoNavidadActiva() ? (
            <>
              <div className="flex justify-center mb-2"><PrecioPromo grande /></div>
              <p className="font-serif text-base text-on-surface-variant mb-6">
                pago único · <strong className="text-secondary">incluye tu sesión de una hora conmigo de regalo</strong> si entrás hasta el 25 de diciembre
              </p>
            </>
          ) : (
            <>
              <p className="font-display text-6xl font-bold text-primary mb-2">$37</p>
              <p className="font-serif text-base text-on-surface-variant mb-6">pago único</p>
            </>
          )}
          <p className="font-serif text-base text-on-surface-variant leading-relaxed mb-6">
            Cuesta esto porque hace una sola cosa, los agudos. Pero la hace entera, y con mi corrección adentro.
          </p>
          <p className="font-serif text-base text-on-surface-variant leading-relaxed mb-8">
            <strong className="text-primary">Y no arriesgás nada.</strong> Si lo hacés durante siete días y sentís que no es para vos, me escribís y te devuelvo el dinero. Sin explicaciones y sin mala cara.
          </p>
          <BotonCompra ubicacion="precio" />
        </div>
      </section>

      {/* Bloque 8 — Cierre */}
      <section className="py-16 md:py-24 px-6 bg-primary text-white">
        <div className="max-w-xl mx-auto text-center">
          <p className="font-serif text-lg leading-relaxed text-white/85 mb-4">
            Al terminar el Día 21 vas a escuchar dos grabaciones tuyas: la del primer día y la del último. Esa es la única prueba que vale, y es tuya.
          </p>
          <p className="font-display text-2xl md:text-3xl font-bold text-white leading-snug mb-10">
            Y si el esfuerzo bajó aunque sea un punto, eso se acumula. Dentro de seis meses sos otro cantante.
          </p>
          {promoNavidadActiva() && (
            <p className="font-serif text-lg text-white mb-6">
              Y si entrás hasta el 25 de diciembre, la primera vez que me escuchás en vivo es en tu sesión de regalo.
            </p>
          )}
          <BotonCompra claro ubicacion="cierre" />
        </div>
      </section>
      <BarraCompraMovil />
    </div>
  );
}
