import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Download } from 'lucide-react';
import { Audience } from '../types';
import TallerSignup from './TallerSignup';
import { TALLER_EN_PAUSA } from '../lib/taller';
import { OptInRecordado, nombreRecordado, optInReciente } from '../lib/optinMemoria';

interface ThankYouOptInViewProps {
  audience: Audience;
}

interface AudienceCopy {
  pdfFile: string;
  pdfLabel: string;
}

const COPY: Record<Audience, AudienceCopy> = {
  // 2026-08-20: reemplaza a Rutina_Antes_de_Cantar.pdf, que prometia un calentamiento
  // generico y no mencionaba los agudos en ningun lado — justo el tema por el que la
  // persona hizo clic. El PDF viejo se deja en public/lead-magnets/ por si se necesita.
  cantantes: {
    pdfFile: '/lead-magnets/Un-Agudo-No-Tiene-Que-Doler.pdf',
    pdfLabel: 'Un agudo no tiene que doler',
  },
  oradores: {
    // 2026-08-18: reemplaza a Rutina_Anti_Fatiga_Vocal_Oradores.pdf. El lead magnet de
    // Oradores pasa a ser el programa de 7 dias, y el correo 1 entrega esta misma hoja:
    // si aca se sigue dando el PDF viejo, la persona recibe dos guias distintas.
    pdfFile: '/lead-magnets/Volumen-y-Matices-00-Empezar-aca.pdf',
    pdfLabel: 'Empezá acá — tu guía de 7 días',
  },
  checklist: {
    pdfFile: '/lead-magnets/Checklist-Agudos-Sanos.pdf',
    pdfLabel: 'Checklist de agudos sanos',
  },
};

export default function ThankYouOptInView({ audience }: ThankYouOptInViewProps) {
  const copy = COPY[audience];
  const esChecklist = audience === 'checklist';
  // Se lee ya en el primer render (inicializador perezoso) para que no haya un parpadeo
  // entre el formulario y el boton de un clic. Los dos helpers atrapan cualquier fallo
  // de `localStorage`, asi que esto no puede tumbar la pagina.
  // `null` significa "pedile los datos": no hay opt-in reciente, o no son de fiar
  // (viejos, corruptos, o el navegador no deja leer) — el caso del link directo.
  const [name, setName] = useState(() => nombreRecordado());
  const [prefill, setPrefill] = useState<OptInRecordado | null>(() => optInReciente());

  // Segunda lectura tras montar, por si el inicializador corrio antes de que el
  // navegador tuviera el dato disponible. Es idempotente.
  useEffect(() => {
    setName(nombreRecordado());
    setPrefill(optInReciente());
  }, []);

  return (
    <div className="w-full bg-surface pt-28 pb-20 md:pb-32 px-6 min-h-screen flex items-center">
      <div className="max-w-2xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface-container-lowest border border-surface-variant p-8 md:p-14 rounded-2xl vocal-shadow text-center flex flex-col items-center"
        >
          <div className="w-16 h-16 bg-secondary/10 text-secondary rounded-full flex items-center justify-center mb-8">
            <CheckCircle size={36} className="stroke-[2px]" />
          </div>

          <h1 className="font-display text-3xl font-bold text-primary mb-4 leading-tight">
            {name ? `Gracias, ${name} 🎶` : 'Gracias 🎶'}
          </h1>

          <p className="font-serif text-on-surface-variant text-base leading-relaxed mb-8 max-w-md">
            {esChecklist ? 'Tu' : 'Tu guía'} <strong className="text-primary font-bold">"{copy.pdfLabel}"</strong> ya está lista. Descárgala ahora mismo{' '}
            {esChecklist
              ? 'y marca los puntos que ya tienes. Te la mando también por correo, para que no se te pierda.'
              : '— y te la mando también por correo, con los videos de cada ejercicio, para que no se te pierda.'}
          </p>

          <a
            href={copy.pdfFile}
            download
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-md mb-6"
          >
            <Download size={14} />
            <span>{esChecklist ? 'Descargar mi checklist en PDF' : 'Descargar mi guía en PDF'}</span>
          </a>

          {/* Announcement only — no download button, delivered day by day over email.
              2026-08-30: audience-aware. Antes anunciaba a TODO EL MUNDO la guia de
              Fundamentos, que es la de cantantes — un orador leia el nombre de un programa
              que no iba a recibir, porque su nurture (Fase 4b) entrega Volumen y Matices. */}
          {esChecklist ? (
            <p className="font-serif text-sm text-on-surface-variant leading-relaxed max-w-md">
              Y desde mañana te acompaño con mi{' '}
              <strong className="text-primary font-semibold">guía de 7 días</strong>: un ejercicio por día, de 10 a 15
              minutos, directo a tu correo. Si no lo ves, revisa la carpeta de correo no deseado.
            </p>
          ) : audience === 'cantantes' ? (
            <p className="font-serif text-sm text-on-surface-variant leading-relaxed max-w-md">
              Y a partir de mañana te acompaño con mi{' '}
              <strong className="text-primary font-semibold">Guía completa de 7 días: Fundamentos de la Técnica Vocal</strong>{' '}
              — un ejercicio nuevo cada día, directo a tu correo. Es la base de aire sobre la que se apoyan
              los tres ejercicios de tu guía: esta semana la base, la siguiente tus agudos.
            </p>
          ) : (
            <p className="font-serif text-sm text-on-surface-variant leading-relaxed max-w-md">
              Y a partir de mañana arranca la semana:{' '}
              <strong className="text-primary font-semibold">un ejercicio nuevo cada día, con su video</strong>{' '}
              — directo a tu correo. La hoja que acabás de bajar es el Día 0: elegí tu frase antes de
              empezar, porque el séptimo día volvés a la misma y escuchás la diferencia.
            </p>
          )}

          {/* 2026-09-14: oferta del programa de $37, solo para cantantes (el producto es de agudos).
              Es el momento de mayor interés: la persona acaba de pedir la guía gratis. */}
          {audience !== 'oradores' && (
            <div className="w-full border-t border-outline-variant/20 mt-10 pt-8 flex flex-col items-center">
              <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3">
                Cuando quieras ir más lejos
              </p>
              <p className="font-display text-2xl font-bold text-primary leading-tight mb-3">Tu agudo en 21 días</p>
              <p className="font-serif text-base text-on-surface-variant leading-relaxed max-w-md mb-6">
                Tres semanas, diez a quince minutos por día, y tu propia voz corregida por mí por WhatsApp.{' '}
                <strong className="text-primary font-semibold">$37, pago único</strong>, con 7 días de garantía.
              </p>
              <a
                href="#tu-agudo-en-21-dias"
                className="w-full sm:w-auto bg-secondary hover:bg-secondary/90 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-md"
              >
                <span>Ver el programa</span>
              </a>
            </div>
          )}

          {/* Taller semanal: el paso siguiente natural en el momento de mayor interés */}
          {!TALLER_EN_PAUSA && (
          <div className="w-full border-t border-outline-variant/20 mt-10 pt-8 flex flex-col items-center">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3">
              Gratis · Todos los miércoles
            </p>
            <p className="font-serif text-base text-on-surface-variant leading-relaxed max-w-md mb-6">
              Y si querés practicar conmigo en vivo, doy un{' '}
              <strong className="text-primary font-semibold">taller gratuito de 45 minutos</strong>{' '}
              todos los miércoles a las 19:00 (hora de El Salvador). Ejercicios prácticos, por Google Meet.
            </p>
            <TallerSignup variante="claro" ctaLabel="Reservar mi lugar en el taller" prefill={prefill} />
          </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
