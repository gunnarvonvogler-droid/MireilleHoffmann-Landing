export type ScreenType =
  | 'home'
  | 'apply'
  | 'contact'
  | 'optin-cantantes'
  | 'optin-oradores'
  | 'optin-checklist'
  | 'gracias-cantantes'
  | 'gracias-oradores'
  | 'gracias-checklist'
  | 'privacidad'
  | 'venta-agudos'
  | 'taller';

export type Audience = 'cantantes' | 'oradores' | 'checklist';

export interface FormState {
  name: string;
  email: string;
  message: string;
}

export interface AccordionItem {
  id: string;
  number: string;
  title: string;
  description: string;
  tags?: string[];
  points?: string[];
}
