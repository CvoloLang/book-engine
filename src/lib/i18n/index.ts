import i18next from 'i18next';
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

// Visuals currently exposes two built-in interface locales.
export function normalizeUiLocale(locale: string | null | undefined): UiLocale {
  return locale === 'ru' ? 'ru' : 'en';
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
