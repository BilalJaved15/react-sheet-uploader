import { createContext, useContext } from 'react';
import { defaultTranslations, type Translations } from './index';

const TranslationsContext = createContext<Translations>(defaultTranslations);

export const TranslationsProvider = TranslationsContext.Provider;

/** The strings for the uploader currently rendering. English outside a provider. */
export function useTranslations(): Translations {
  return useContext(TranslationsContext);
}
