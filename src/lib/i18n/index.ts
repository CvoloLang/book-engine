import i18next from 'i18next';
import type { DiagramLocale, DiagramMessages } from '@cvolo/visuals';
import siteConfig from '$lib/generated/site-config.json';
import en from './messages/en.json';
import ru from './messages/ru.json';

const builtIn = { en, ru } as const;
const overrides = siteConfig.translations as Record<string, Record<string, string>>;
const resources: Record<string, { translation: Record<string, string> }> = Object.fromEntries(
  [...new Set(['en', 'ru', ...siteConfig.languages.map(language => language.id)])].map(id => [
    id,
    { translation: { ...en, ...builtIn[id as keyof typeof builtIn], ...overrides[id] } }
  ])
);

export type UiLocale = keyof typeof builtIn;
export type TranslationKey = keyof typeof en;
export type TranslationOptions = Record<string, string | number | boolean>;

/** Project diagram translations share the interface dictionary, under visuals.*. */
export function diagramLocale(locale: string): DiagramLocale {
  const messages = Object.fromEntries(Object.entries(overrides[locale] ?? {})
    .filter(([key]) => key.startsWith('visuals.'))
    .map(([key, value]) => [key.slice('visuals.'.length), value])) as Partial<DiagramMessages>;
  return { locale, messages };
}

const fallbackLocale = siteConfig.site.defaultLanguage;

void i18next.init({
  resources,
  lng: fallbackLocale,
  fallbackLng: 'en',
  supportedLngs: Object.keys(resources),
  load: 'currentOnly',
  keySeparator: false,
  nsSeparator: false,
  initAsync: false,
  interpolation: { escapeValue: false }
});

export function t(
  locale: string | null | undefined,
  key: TranslationKey,
  options: TranslationOptions = {}
): string {
  return String(i18next.t(key, { ...options, lng: locale && Object.hasOwn(resources, locale) ? locale : fallbackLocale }));
}
