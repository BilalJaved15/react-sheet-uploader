/**
 * Translations: dictionary integrity, locale resolution, overrides, and the
 * component actually rendering in the chosen language.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  builtInTranslations,
  coerceValue,
  defaultTranslations,
  formatMessage,
  formatPlural,
  matchBuiltInLocale,
  normalizeField,
  resolveTranslations,
  SheetUploader,
  validateRecords,
  validationMessagesFrom,
  type Field,
  type Translations,
} from '../index';
import { createBlankRecords } from '../core/pipeline';

/* -------------------------------------------------------------------------- */
/* Dictionary integrity                                                        */
/* -------------------------------------------------------------------------- */

/** Flattens a dictionary to `path -> string`, e.g. `review.deleteTitle.one`. */
function flatten(value: unknown, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof value === 'string') {
    out.set(prefix, value);
    return out;
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    for (const [path, text] of flatten(child, prefix ? `${prefix}.${key}` : key)) {
      out.set(path, text);
    }
  }
  return out;
}

function placeholders(text: string): string[] {
  return [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
}

const english = flatten(defaultTranslations);

describe('built-in dictionaries', () => {
  it('ships en, de, es, it, nl and ja, with English as the default', () => {
    expect(Object.keys(builtInTranslations).sort()).toEqual(['de', 'en', 'es', 'it', 'ja', 'nl']);
    expect(builtInTranslations.en).toBe(defaultTranslations);
  });

  for (const [locale, dictionary] of Object.entries(builtInTranslations)) {
    describe(locale, () => {
      const flat = flatten(dictionary);

      it('has exactly the same keys as English', () => {
        expect([...flat.keys()].sort()).toEqual([...english.keys()].sort());
      });

      it('uses the same {placeholders} as English in every string', () => {
        const mismatches: string[] = [];
        for (const [path, text] of english) {
          // Plural forms are compared as a pair: a singular may drop `{count}`
          // ("Delete this row?"), but the message as a whole must use exactly
          // the placeholders English fills.
          const isPlural = /\.(one|other)$/.test(path);
          const expected = placeholders(isPlural ? pluralUnion(english, path) : text);
          const actual = placeholders(isPlural ? pluralUnion(flat, path) : (flat.get(path) ?? ''));
          if (actual.join() !== expected.join()) {
            mismatches.push(`${path}: ${JSON.stringify(flat.get(path))}`);
          }
        }
        expect(mismatches).toEqual([]);
      });

      it('has no empty strings', () => {
        const empty = [...flat].filter(([, text]) => text.trim() === '').map(([path]) => path);
        expect(empty).toEqual([]);
      });
    });
  }
});

/** Both forms of a plural joined, so placeholders are compared per message. */
function pluralUnion(flat: Map<string, string>, path: string): string {
  const base = path.replace(/\.(one|other)$/, '');
  return `${flat.get(`${base}.one`) ?? ''} ${flat.get(`${base}.other`) ?? ''}`;
}

/* -------------------------------------------------------------------------- */
/* Resolution and formatting                                                   */
/* -------------------------------------------------------------------------- */

describe('locale resolution', () => {
  it('matches on the language subtag', () => {
    expect(matchBuiltInLocale('ja')).toBe('ja');
    expect(matchBuiltInLocale('ja-JP')).toBe('ja');
    expect(matchBuiltInLocale('de-DE')).toBe('de');
    expect(matchBuiltInLocale('nl_NL')).toBe('nl');
    expect(matchBuiltInLocale(' ES-mx ')).toBe('es');
    expect(matchBuiltInLocale('fr-FR')).toBeNull();
    expect(matchBuiltInLocale(undefined)).toBeNull();
  });

  it('falls back to English for unknown or missing locales', () => {
    expect(resolveTranslations('fr')).toBe(defaultTranslations);
    expect(resolveTranslations(undefined)).toBe(defaultTranslations);
    expect(resolveTranslations('')).toBe(defaultTranslations);
  });

  it('lays partial overrides over the chosen dictionary without mutating it', () => {
    const resolved = resolveTranslations('ja', {
      common: { cancel: 'やめる' },
      review: { deleteTitle: { other: '{count} 件を消しますか？' } },
      // Unknown keys are ignored rather than added.
      ...({ bogus: { nope: 'x' } } as object),
    });

    expect(resolved.common.cancel).toBe('やめる');
    expect(resolved.common.back).toBe(builtInTranslations.ja.common.back);
    expect(resolved.review.deleteTitle).toEqual({
      one: builtInTranslations.ja.review.deleteTitle.one,
      other: '{count} 件を消しますか？',
    });
    expect('bogus' in resolved).toBe(false);
    expect(builtInTranslations.ja.common.cancel).toBe('キャンセル');
  });

  it('fills placeholders and picks plural forms', () => {
    expect(formatMessage('Add {name}', { name: 'Contacts' })).toBe('Add Contacts');
    expect(formatMessage('{unknown} stays', {})).toBe('{unknown} stays');
    // Substituted values are not re-scanned.
    expect(formatMessage('"{value}"', { value: '{name}' })).toBe('"{name}"');

    const rows = defaultTranslations.export.rows;
    expect(formatPlural(rows, 1)).toBe('1 row');
    expect(formatPlural(rows, 0)).toBe('0 rows');
    expect(formatPlural(rows, 1200, { count: '1,200' })).toBe('1,200 rows');
  });
});

/* -------------------------------------------------------------------------- */
/* Headless validation messages                                                */
/* -------------------------------------------------------------------------- */

describe('validation messages', () => {
  it('stay English by default', () => {
    const field = normalizeField({ key: 'email', label: 'Email', type: 'email' });
    expect(coerceValue('nope', field).error).toBe('Not a valid email address');
  });

  it('follow the messages attached to a field', () => {
    const ja = validationMessagesFrom(builtInTranslations.ja);
    const email = normalizeField({ key: 'email', label: 'メール', type: 'email' }, false, ja);
    expect(coerceValue('nope', email).error).toBe('有効なメールアドレスではありません');

    const tags = normalizeField(
      {
        key: 'tags',
        label: 'Tags',
        type: 'multi-select',
        selectOptions: [{ label: 'A', value: 'a' }],
      },
      false,
      ja,
    );
    expect(coerceValue('x, y', tags).error).toBe('"x"、"y" は許可されている選択肢ではありません');

    const de = validationMessagesFrom(builtInTranslations.de);
    const name = normalizeField(
      { key: 'name', label: 'Name', validators: [{ validate: 'required' }] },
      false,
      de,
    );
    const other = normalizeField({ key: 'other', label: 'Other' }, false, de);
    const records = createBlankRecords([name, other], 1, [{ other: 'filled' }]);
    validateRecords(records, [name, other]);
    expect(records[0]?.cells.name?.issues).toEqual([
      { message: 'Name ist ein Pflichtfeld', level: 'error' },
    ]);
  });
});

/* -------------------------------------------------------------------------- */
/* The component                                                               */
/* -------------------------------------------------------------------------- */

const FIELDS: Field[] = [
  { label: 'First Name', key: 'firstName', validators: [{ validate: 'required' }] },
  { label: 'Email', key: 'email', type: 'email' },
];

const CSV = ['First Name,Email', 'Ada,ada@example.com', ',not-an-email'].join('\n');

function csvFile(contents = CSV, name = 'contacts.csv') {
  return new File([contents], name, { type: 'text/csv' });
}

function Harness(props: Record<string, unknown>) {
  return (
    <SheetUploader
      fields={FIELDS}
      settings={{
        invalidDataBehavior: 'BLOCK_SUBMIT',
        reviewStep: { enableNavigatingErrors: true },
      }}
      {...props}
    >
      <button>Open</button>
    </SheetUploader>
  );
}

async function upload(user: ReturnType<typeof userEvent.setup>, file: File) {
  await user.upload(document.querySelector('input[type="file"]') as HTMLInputElement, file);
}

describe('SheetUploader in other languages', () => {
  it('renders Japanese with locale "ja-JP"', async () => {
    const user = userEvent.setup();
    render(<Harness locale="ja-JP" />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    const dialog = await screen.findByRole('dialog', { name: 'データのインポート' });
    expect(within(dialog).getByText('ここにファイルをドロップするか、クリックして選択してください')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'キャンセル' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /データを手動で入力/ })).toBeInTheDocument();
    expect(within(dialog).getByRole('navigation', { name: 'インポートの進行状況' })).toHaveTextContent(
      'アップロード',
    );

    await upload(user, csvFile());
    await screen.findByText('列名が含まれている行はどれですか？');
    await user.click(screen.getByRole('button', { name: '次へ' }));

    await screen.findByText('列の対応付け', { selector: 'h3' });
    expect(screen.getByLabelText('列 Email の対応付け')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '次へ' }));

    await screen.findByRole('grid');
    expect(screen.getByRole('button', { name: '送信' })).toBeDisabled();
    expect(screen.getByText('続行する前に、エラーのある 1 行を修正してください。')).toBeInTheDocument();
    expect(screen.getByText('First Name は必須です')).toBeInTheDocument();
    expect(screen.getByText('有効なメールアドレスではありません')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('行を検索')).toBeInTheDocument();
  });

  it('renders German with locale "de-DE"', async () => {
    const user = userEvent.setup();
    render(
      <Harness
        locale="de-DE"
        settings={{ importIdentifier: 'Kontakte', reviewStep: { enableNavigatingErrors: true } }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await screen.findByRole('dialog', { name: 'Kontakte hinzufügen' });
    expect(screen.getByText('Datei hierher ziehen oder klicken, um sie auszuwählen')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abbrechen' })).toBeInTheDocument();

    await upload(user, csvFile());
    await screen.findByText('Welche Zeile enthält Ihre Spaltennamen?');
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await screen.findByText('Spalten zuordnen', { selector: 'h3' });
    await user.click(screen.getByRole('button', { name: 'Weiter' }));

    await screen.findByRole('grid');
    expect(screen.getByRole('button', { name: /Exportieren/ })).toBeInTheDocument();
    expect(screen.getByText('Keine gültige E-Mail-Adresse')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Zurück' })).toBeInTheDocument();
  });

  it('falls back to English for an unsupported locale', async () => {
    const user = userEvent.setup();
    render(<Harness locale="fr-FR" />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await screen.findByRole('dialog', { name: 'Import data' });
    expect(screen.getByText('Drop a file here, or click to browse')).toBeInTheDocument();
  });

  it('reads settings.reviewStep.locale when the prop is absent', async () => {
    const user = userEvent.setup();
    render(<Harness settings={{ reviewStep: { locale: 'nl' } }} />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await screen.findByRole('dialog', { name: 'Gegevens importeren' });
    expect(screen.getByRole('button', { name: 'Annuleren' })).toBeInTheDocument();
  });

  it('applies translation overrides on top of the locale and on top of English', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Harness
        locale="ja"
        translations={{
          upload: { dropzoneTitle: 'CSV をここに置いてください' },
          common: { cancel: 'やめる' },
        }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await screen.findByRole('dialog', { name: 'データのインポート' });
    expect(screen.getByText('CSV をここに置いてください')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'やめる' })).toBeInTheDocument();
    // Untouched strings still come from the Japanese dictionary.
    expect(screen.getByRole('button', { name: /データを手動で入力/ })).toBeInTheDocument();
    unmount();

    render(
      <Harness
        translations={{ modal: { defaultTitle: 'Bring in your assets' }, stepper: { upload: 'File' } }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog', { name: 'Bring in your assets' });
    expect(screen.getByRole('navigation', { name: 'Import progress' })).toHaveTextContent('File');
  });

  it('localizes file errors in the banner but hands onError the original error', async () => {
    const user = userEvent.setup();
    const onError = vi.fn();
    render(<Harness locale="ja" onError={onError} />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await upload(user, new File(['[]'], 'empty.json', { type: 'application/json' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('このファイルにはデータがありません。');
    await waitFor(() => expect(onError).toHaveBeenCalled());
    const error = onError.mock.calls[0]?.[0] as Error & { code?: string };
    expect(error.message).toBe('That file has no data in it.');
    expect(error.code).toBe('noData');
  });

  it('keeps every dictionary assignable to Translations', () => {
    // Compile-time guard as much as a runtime one.
    const all: Translations[] = Object.values(builtInTranslations);
    expect(all).toHaveLength(6);
  });
});
