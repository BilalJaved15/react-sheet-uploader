/**
 * Translations: the built-in dictionaries, locale resolution and the small
 * formatting helpers every component uses.
 *
 * Deliberately not `Intl.MessageFormat`-grade: `{name}` placeholders and a
 * one/other plural cover every string in the package, and keep the bundle
 * free of an i18n dependency.
 */

import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { it } from './locales/it';
import { ja } from './locales/ja';
import { nl } from './locales/nl';
import type { BuiltInLocale, DeepPartial, TranslationPlural, Translations } from './types';

export type { BuiltInLocale, DeepPartial, TranslationPlural, Translations } from './types';

/** The English strings, used whenever no locale or an unknown locale is given. */
export const defaultTranslations: Translations = en;

/** Every dictionary that ships with the package, keyed by language subtag. */
export const builtInTranslations: Readonly<Record<BuiltInLocale, Translations>> = {
  en,
  de,
  es,
  it,
  nl,
  ja,
};

export type MessageParams = Record<string, string | number>;

/**
 * Fills `{name}` placeholders. Unknown placeholders are left as written, and
 * substituted values are never re-scanned, so a cell value containing braces
 * passes through untouched.
 */
export function formatMessage(template: string, params: MessageParams = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

/**
 * Picks the singular or plural form for `count`, then fills placeholders.
 * `{count}` defaults to the bare number; pass `params.count` to show it
 * formatted (for instance with thousands separators).
 */
export function formatPlural(
  forms: TranslationPlural,
  count: number,
  params: MessageParams = {},
): string {
  return formatMessage(count === 1 ? forms.one : forms.other, { count, ...params });
}

/**
 * Maps a BCP 47 tag ("ja", "ja-JP", "de_DE", "pt-BR") to a built-in
 * dictionary by its language subtag. Returns null when none matches.
 */
export function matchBuiltInLocale(locale: string | undefined | null): BuiltInLocale | null {
  if (typeof locale !== 'string') return null;
  const language = locale.trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return Object.prototype.hasOwnProperty.call(builtInTranslations, language)
    ? (language as BuiltInLocale)
    : null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge<T>(base: T, overrides: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(overrides)) return base;
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    if (!(key in base)) continue;
    const current = (base as Record<string, unknown>)[key];
    if (isPlainObject(current)) {
      result[key] = deepMerge(current, value);
    } else if (typeof value === 'string') {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * Resolves the strings to show: the built-in dictionary for `locale` (English
 * when it has none), with any `overrides` laid on top. Overrides may be
 * partial at any depth; keys the package does not know are ignored.
 */
export function resolveTranslations(
  locale?: string | null,
  overrides?: DeepPartial<Translations> | null,
): Translations {
  const base = builtInTranslations[matchBuiltInLocale(locale) ?? 'en'];
  return overrides ? deepMerge(base, overrides) : base;
}
