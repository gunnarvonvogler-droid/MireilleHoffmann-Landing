import React from 'react';
import { Award, Brain, Music, Sparkles } from 'lucide-react';

// Quién es Mireille: el mismo bloque en la portada y en la página de venta (Gunnar, 23/12).
// `children` reemplaza el párrafo: la venta lo pasa en primera persona, la portada usa el de acá.
export default function BioMireille({ id, children }: { id: string; children?: React.ReactNode }) {
  return (
      <section id={id} className="py-20 md:py-32 bg-surface-container-low w-full">
        <div className="max-w-7xl mx-auto px-6 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
            {/* Bio Portrait left */}
            <div className="lg:col-span-5 relative order-2 lg:order-1">
              <div className="relative aspect-[4/5] w-full rounded-xl vocal-shadow overflow-hidden border border-surface-variant">
                <img
                  src="/portada/mimi-retrato.jpg"
                  loading="lazy"
                  alt="Retrato de Mireille Hoffmann"
                  className="w-full h-full object-cover grayscale"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 right-4 lg:-right-6 bg-white p-6 md:p-8 rounded-xl vocal-shadow max-w-[260px] border border-outline-variant/30">
                <p className="font-display text-primary text-5xl md:text-6xl font-bold leading-none mb-1">20+</p>
                <p className="font-sans text-xs text-on-surface-variant uppercase tracking-widest font-bold leading-relaxed">
                  Años de Trayectoria en Francia y Bolivia
                </p>
              </div>
            </div>

            {/* Bio content right */}
            <div className="lg:col-span-7 flex flex-col items-start text-left order-1 lg:order-2">
              <h2 className="font-display text-4xl md:text-5xl font-bold text-primary mb-4">
                Mireille Hoffmann
              </h2>
              <div className="w-16 h-1 bg-secondary mb-8"></div>
              
              <div className="space-y-4 font-serif text-lg text-on-surface-variant leading-relaxed mb-8">
                {children ?? (
                  <p>
                    Con más de 20 años de experiencia escénica y una certificación internacional en <strong className="text-primary font-semibold">"Chant Voix & Corps"</strong>, Mireille propone un enfoque multidisciplinario que trasciende lo convencional. Su formación integra las artes escénicas con la disciplina del yoga, creando un puente único entre la fisiología del sonido y la conciencia corporal.
                  </p>
                )}
              </div>

              {/* Bio Pillars */}
              <div className="space-y-6 w-full">
                <div className="flex items-start gap-5 group">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-primary/5 flex items-center justify-center text-secondary group-hover:bg-secondary/10 transition-colors">
                    <Award size={20} className="stroke-[2px]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-primary mb-1">
                      Certificada Chant Voix & Corps en Paris/Francia
                    </h3>
                    <p className="font-serif text-sm text-on-surface-variant">
                      Pedagogía de la voz integrando cuerpo, movimiento y bienestar.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5 group">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-primary/5 flex items-center justify-center text-secondary group-hover:bg-secondary/10 transition-colors">
                    <Brain size={20} className="stroke-[2px]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-primary mb-1">
                      Instructor Certificado de Yoga
                    </h3>
                    <p className="font-serif text-sm text-on-surface-variant">
                      Alineación del cuerpo, control de la respiración y reducción del estrés.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5 group">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-primary/5 flex items-center justify-center text-secondary group-hover:bg-secondary/10 transition-colors">
                    <Sparkles size={20} className="stroke-[2px]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-primary mb-1">
                      Enfoque en neurofisiología del aprendizaje sensorimotor
                    </h3>
                    <p className="font-serif text-sm text-on-surface-variant">
                      Cómo reacciona el cerebro para fijar hábitos vocales estables y sin esfuerzo.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5 group">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-primary/5 flex items-center justify-center text-secondary group-hover:bg-secondary/10 transition-colors">
                    <Music size={20} className="stroke-[2px]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-primary mb-1">
                      Metodología inspirada en la CVT de Elena Hurstel
                    </h3>
                    <p className="font-serif text-sm text-on-surface-variant">
                      Complete Vocal Technique orientada a una pedagogía sana, precisa y moderna.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
