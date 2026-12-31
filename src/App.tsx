import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HomeView from './components/HomeView';
import ApplyNowView from './components/ApplyNowView';
import ContactView from './components/ContactView';
import OptInView from './components/OptInView';
import ThankYouOptInView from './components/ThankYouOptInView';
import PrivacyView from './components/PrivacyView';
import SalesPageView from './components/SalesPageView';
import TallerSeccion from './components/TallerSeccion';
import { ScreenType } from './types';
import { ArrowUp, Sparkles, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const hashToScreen: Record<string, ScreenType> = {
  '#apply': 'apply',
  '#contact': 'contact',
  '#guia-cantantes': 'optin-cantantes',
  '#guia-oradores': 'optin-oradores',
  // El mensaje automático de «comenta AGUDOS» lleva aquí (30/12).
  '#checklist': 'optin-checklist',
  '#gracias-cantantes': 'gracias-cantantes',
  '#gracias-checklist': 'gracias-checklist',
  '#gracias-oradores': 'gracias-oradores',
  '#privacidad': 'privacidad',
  '#tu-agudo-en-21-dias': 'venta-agudos',
  // El link que se reparte para anotarse al taller (24/09). No es `#taller` porque ese
  // id ya es el ancla de la franja del taller dentro de la home.
  '#taller-gratis': 'taller',
};

// La página de venta tiene dirección propia desde el 28/12: Google ignora lo que va después del `#`.
// El enlace viejo (#tu-agudo-en-21-dias) sigue abriendo la misma página: lo usan anuncios y correos.
const RUTA_VENTA = '/tu-agudo-en-21-dias/';

const screenFromUrl = (): ScreenType => {
  // Meta y otros redirectores pueden pegar parámetros al fragmento
  // (#guia-cantantes?fbclid=…). Nos quedamos solo con la ruta.
  const hash = '#' + window.location.hash.replace(/^#/, '').split(/[?&]/)[0];
  if (hashToScreen[hash]) return hashToScreen[hash];
  return window.location.pathname.startsWith(RUTA_VENTA.slice(0, -1)) ? 'venta-agudos' : 'home';
};

// `inicial` solo la pasa el prerender, que no tiene navegador de donde leer la dirección.
export default function App({ inicial }: { inicial?: ScreenType }) {
  // El hash se lee al inicializar el estado, no en un efecto posterior. Si no,
  // en una carga directa (#guia-oradores) se monta primero 'home' con opacity 0
  // y el efecto lo cambia al instante: AnimatePresence (mode="wait") encadena la
  // salida de 'home' y la entrada de la pantalla real, ~0.8s en blanco antes de
  // ver nada. Con el estado ya correcto en el primer render, es una sola entrada.
  const [screen, setScreen] = useState<ScreenType>(() => inicial ?? screenFromUrl());
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Sync state with URL hash for a premium SPA experience
  useEffect(() => {
    const handleUrlChange = () => setScreen(screenFromUrl());
    window.addEventListener('hashchange', handleUrlChange);
    window.addEventListener('popstate', handleUrlChange);
    return () => {
      window.removeEventListener('hashchange', handleUrlChange);
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, []);

  // Quien llega por el enlace viejo de la venta ve (y comparte) la dirección nueva.
  useEffect(() => {
    if (screen === 'venta-agudos' && window.location.pathname !== RUTA_VENTA) {
      window.history.replaceState(null, '', RUTA_VENTA + window.location.search);
    }
  }, [screen]);

  // Una pantalla nueva siempre arranca arriba, también cuando se llega por un enlace
  // con hash (el bloque de oferta de la página de gracias lleva a la de venta).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  const handleScreenChange = (newScreen: ScreenType) => {
    setScreen(newScreen);
    // Update hash gracefully
    const screenToHash: Partial<Record<ScreenType, string>> = {
      apply: '#apply',
      contact: '#contact',
      'optin-cantantes': '#guia-cantantes',
      'optin-oradores': '#guia-oradores',
      'optin-checklist': '#checklist',
      'gracias-cantantes': '#gracias-cantantes',
      'gracias-checklist': '#gracias-checklist',
      'gracias-oradores': '#gracias-oradores',
      privacidad: '#privacidad',
      taller: '#taller-gratis',
    };
    const ruta = newScreen === 'venta-agudos' ? RUTA_VENTA : '/';
    window.history.pushState(null, '', ruta + window.location.search + (screenToHash[newScreen] ?? ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleScrollVisibility = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScrollVisibility);
    return () => window.removeEventListener('scroll', handleScrollVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlan = (planName: string) => {
    setSelectedPlan(planName);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface relative selection:bg-secondary/20 selection:text-secondary overflow-x-hidden">
      {/* Premium subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-200px] left-1/4 w-[600px] h-[600px] rounded-full bg-secondary/5 blur-[120px]"></div>
        <div className="absolute top-[-100px] right-1/4 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[100px]"></div>
      </div>

      {/* Persistent Navigation Header */}
      <Header currentScreen={screen} setScreen={handleScreenChange} />

      {/* Main Screen Transition Canvas */}
      <main className="flex-grow z-10 w-full flex flex-col items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="w-full flex flex-col items-center"
          >
            {screen === 'home' && (
              <HomeView setScreen={handleScreenChange} onSelectPlan={handleSelectPlan} />
            )}
            {screen === 'apply' && (
              <ApplyNowView selectedPlan={selectedPlan} />
            )}
            {screen === 'contact' && (
              <ContactView />
            )}
            {screen === 'optin-cantantes' && (
              <OptInView audience="cantantes" setScreen={handleScreenChange} />
            )}
            {screen === 'optin-oradores' && (
              <OptInView audience="oradores" setScreen={handleScreenChange} />
            )}
            {screen === 'optin-checklist' && (
              <OptInView audience="checklist" setScreen={handleScreenChange} />
            )}
            {screen === 'gracias-checklist' && (
              <ThankYouOptInView audience="checklist" />
            )}
            {screen === 'gracias-cantantes' && (
              <ThankYouOptInView audience="cantantes" />
            )}
            {screen === 'gracias-oradores' && (
              <ThankYouOptInView audience="oradores" />
            )}
            {screen === 'privacidad' && (
              <PrivacyView />
            )}
            {screen === 'venta-agudos' && (
              <SalesPageView />
            )}
            {screen === 'taller' && (
              <TallerSeccion pagina />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Sticky Widgets & Actions */}
      {/* En la página de venta, en el móvil, sube por encima de la barra de compra fija */}
      <div className={`fixed right-6 z-40 flex flex-col gap-3 ${screen === 'venta-agudos' ? 'bottom-24 md:bottom-6' : 'bottom-6'}`}>
        {/* Contact/WhatsApp floating button (only on home screen) */}
        {screen === 'home' && (
          <motion.a
            href="https://wa.me/50366801471?text=Hola%20Mireille,%20estoy%20viendo%20tu%20landing%20page%20y%20me%20gustaría%20conversar."
            target="_blank"
            rel="noreferrer"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg hover:bg-emerald-600 transition-colors cursor-pointer group"
            title="Chat en WhatsApp"
          >
            <MessageCircle size={20} className="fill-white stroke-none group-hover:scale-110 transition-transform" />
          </motion.a>
        )}

        {/* Back to Top button */}
        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={scrollToTop}
              className="w-12 h-12 rounded-full bg-primary text-white border border-outline-variant/10 flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              <ArrowUp size={18} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
