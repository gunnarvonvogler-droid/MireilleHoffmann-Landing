import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { Audience, ScreenType } from '../types';
import { sendLeadToFunnel } from '../lib/funnelWebhook';
import { recordarOptIn } from '../lib/optinMemoria';

interface OptInViewProps {
  audience: Audience;
  setScreen: (screen: ScreenType) => void;
}

interface AudienceCopy {
  eyebrow: string;
  headline: string;
  subheadline: string;
  leadMagnetTitle: string;
  steps: string[];
  ctaLabel: string;
  thanksScreen: ScreenType;
  tipo?: string;
  legal?: { acepta: string; baja: string };
}

const COPY: Record<Audience, AudienceCopy> = {
  // 2026-08-20: el copy pasa del calentamiento generico a los agudos. Motivo: el reel
  // "Un agudo no tiene que doler" es la unica pieza que Meta distribuye sola a desconocidos,
  // y mandaba a una pagina que prometia otra cosa. La promesa del anuncio y la de la pagina
  // ahora son la misma frase. Ver "Rendimiento del Contenido Publicado" en el vault.
  cantantes: {
    eyebrow: 'Para cantantes',
    headline: 'Un agudo no tiene que doler',
    subheadline:
      'Si al subir sentís que algo se aprieta, que raspa, que tenés que empujar desde la garganta — no te falta voz. Estás empujando desde donde no hay que empujar. Te mando los 3 ejercicios que lo cambian, con un video para cada uno.',
    leadMagnetTitle: 'Un agudo no tiene que doler',
    steps: ['Medir cuánto forzás', 'Aflojar la garganta', 'Subir la resonancia'],
    ctaLabel: 'Quiero mi guía gratis',
    thanksScreen: 'gracias-cantantes',
  },
  // 2026-08-30: el copy pasa de la rutina antifatiga al programa de 7 dias. Motivo: el iman
  // se reemplazo el 18/08 y se actualizo la entrega pero NO esta pagina, asi que los videos
  // prometian "programa de 7 dias para mas volumen", la pagina ofrecia "3 pasos para no
  // quedarte sin voz", y la entrega volvia a ser el programa de 7 dias. Es la misma averia
  // que costo del 11 al 20 de agosto en cantantes. Ver "Rendimiento del Contenido Publicado".
  oradores: {
    eyebrow: 'Para oradores, docentes y conferencistas',
    headline: 'Más volumen y más matices en tu voz, en 7 días',
    subheadline:
      'Clases, charlas, presentaciones largas. Si al final del día te quedás sin voz, no es que hables demasiado: es que estás sacando el volumen de la garganta, que es el único sitio de donde no sale. Siete días, diez minutos por día, un ejercicio y un video cada mañana.',
    leadMagnetTitle: 'Más volumen y más matices en tu voz',
    steps: ['Sostener la frase entera', 'De la barriga a la cabeza', 'Las vocales que cortan el ruido'],
    ctaLabel: 'Quiero mi programa gratis',
    thanksScreen: 'gracias-oradores',
  },
  // 2026-12-30: puerta de «comenta AGUDOS». Antes el mensaje mandaba el PDF directo y nadie dejaba
  // su correo. Va en tuteo, como el mensaje que trae aquí.
  checklist: {
    eyebrow: 'Para cantantes',
    headline: 'Tu checklist de agudos sanos',
    subheadline:
      'Diez puntos para saber qué le falta a tu agudo. Déjame tu correo: hoy recibes la checklist y, desde mañana, un ejercicio por día durante 7 días.',
    leadMagnetTitle: 'Checklist de agudos sanos',
    tipo: 'Gratis, con mi guía de 7 días',
    steps: ['Hoy: la checklist, en PDF', 'Desde mañana: un ejercicio por día', '7 días, de 10 a 15 minutos'],
    ctaLabel: 'Quiero mi checklist',
    thanksScreen: 'gracias-checklist',
    legal: { acepta: 'Al enviar aceptas nuestra', baja: 'Puedes darte de baja cuando quieras.' },
  },
};

export default function OptInView({ audience, setScreen }: OptInViewProps) {
  const copy = COPY[audience];
  const [formData, setFormData] = useState({ nombre: '', whatsapp: '', email: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nombre.trim()) newErrors.nombre = 'Tu nombre es requerido';
    // El correo es obligatorio: la secuencia de 7 días se entrega solo por email.
    if (!formData.email.trim()) {
      newErrors.email = 'Tu correo electrónico es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'El correo electrónico no es válido';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // El almacenamiento del navegador es un extra, no parte de la cadena crítica.
    // En navegación privada de Safari `localStorage` lanza excepción, y sin este
    // try/catch el error cortaba el envío del lead y la navegación a la thank-you page:
    // la persona se quedaba mirando el formulario y el contacto no llegaba a nadie.
    try {
      const current = JSON.parse(localStorage.getItem('optins') || '[]');
      current.push({
        ...formData,
        audience,
        id: Date.now(),
        date: new Date().toISOString(),
      });
      localStorage.setItem('optins', JSON.stringify(current));
    } catch {
      /* Sin historial local. El lead igual sale al CRM, que es lo que cuenta. */
    }
    // Nombre + correo + marca de tiempo: es lo que le permite a la thank-you page
    // ofrecer la inscripción al taller de un solo clic, sin volver a pedir nada.
    recordarOptIn(formData.nombre.trim(), formData.email.trim());

    sendLeadToFunnel({
      form_type: 'optin',
      source: `optin-${audience}`,
      nombre: formData.nombre,
      telefono: formData.whatsapp,
      email: formData.email,
    });

    window.fbq?.('track', 'Lead');

    setScreen(copy.thanksScreen);
  };

  return (
    <div className="w-full bg-surface pt-28 pb-20 md:pb-32 px-6 min-h-screen flex items-center">
      <div className="max-w-3xl mx-auto w-full">
        <div className="text-center mb-10">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block font-serif italic text-lg text-secondary mb-4"
          >
            {copy.eyebrow}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-primary leading-tight mb-6"
          >
            {copy.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-serif text-base sm:text-lg text-on-surface-variant leading-relaxed max-w-2xl mx-auto"
          >
            {copy.subheadline}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-surface-container-lowest border border-surface-variant rounded-2xl vocal-shadow overflow-hidden grid grid-cols-1 md:grid-cols-12"
        >
          {/* Left: what they get */}
          <div className="md:col-span-5 bg-primary text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center text-secondary mb-5">
                <Sparkles size={18} />
              </div>
              <h2 className="font-display text-xl font-bold mb-1 text-white leading-tight">
                {copy.leadMagnetTitle}
              </h2>
              <p className="font-serif italic text-sm text-secondary mb-4">{copy.tipo ?? 'Guía gratuita'}</p>
              <ul className="space-y-3 text-sm font-serif text-primary-fixed-dim">
                {copy.steps.map((step, i) => (
                  <li key={step} className="flex gap-3 items-start">
                    <span className="w-5 h-5 bg-secondary/20 rounded-full flex items-center justify-center text-secondary shrink-0 mt-0.5 font-sans text-xs font-bold">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="font-serif text-xs text-primary-fixed-dim mt-8 pt-6 border-t border-white/10">
              Por Mireille Hoffmann, certificada en Chant Voix & Corps (París), con más de 20 años de trayectoria escénica en Francia y Bolivia.
            </p>
          </div>

          {/* Right: minimal form */}
          <form onSubmit={handleSubmit} className="md:col-span-7 p-8 md:p-10 flex flex-col justify-center gap-5">
            <div className="flex flex-col gap-1.5 items-start">
              <label className="font-sans text-xs uppercase tracking-wider font-bold text-on-surface-variant">
                Nombre *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className={`w-full bg-surface border rounded-xl px-4 py-3 font-serif text-sm focus:outline-none focus:border-secondary transition-colors ${
                  errors.nombre ? 'border-red-400 focus:border-red-400' : 'border-outline-variant'
                }`}
                placeholder="Tu nombre"
              />
              {errors.nombre && (
                <span className="text-xs text-red-500 font-sans flex items-center gap-1 mt-1">
                  <AlertCircle size={10} /> {errors.nombre}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5 items-start">
              <label className="font-sans text-xs uppercase tracking-wider font-bold text-on-surface-variant">
                WhatsApp <span className="normal-case tracking-normal font-normal">(opcional)</span>
              </label>
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full bg-surface border border-outline-variant rounded-xl px-4 py-3 font-serif text-sm focus:outline-none focus:border-secondary transition-colors"
                placeholder="+503 7000 0000"
              />
            </div>

            <div className="flex flex-col gap-1.5 items-start">
              <label className="font-sans text-xs uppercase tracking-wider font-bold text-on-surface-variant">
                Correo electrónico *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full bg-surface border rounded-xl px-4 py-3 font-serif text-sm focus:outline-none focus:border-secondary transition-colors ${
                  errors.email ? 'border-red-400 focus:border-red-400' : 'border-outline-variant'
                }`}
                placeholder="tu@correo.com"
              />
              {errors.email && (
                <span className="text-xs text-red-500 font-sans flex items-center gap-1 mt-1">
                  <AlertCircle size={10} /> {errors.email}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full mt-2 bg-secondary hover:bg-secondary/90 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 rounded-xl flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-md"
            >
              <span>{copy.ctaLabel}</span>
              <ArrowRight size={14} />
            </button>

            <p className="font-serif text-xs text-on-surface-variant leading-relaxed text-center">
              {copy.legal?.acepta ?? 'Al enviar aceptás nuestra'}{' '}
              <a href="#privacidad" className="underline underline-offset-2 hover:text-secondary transition-colors">
                política de privacidad
              </a>
              . {copy.legal?.baja ?? 'Podés darte de baja cuando quieras.'}
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
