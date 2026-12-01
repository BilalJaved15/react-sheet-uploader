/**
 * The shape of every user-facing string in the uploader.
 *
 * Values may contain `{name}` placeholders, filled in by `formatMessage`.
 * Anything that reads differently for one item and for many is a
 * `TranslationPlural`, resolved by `formatPlural`.
 */

import type { FieldTypeName } from '../types';

/** A message with a singular and a plural form. `{count}` is always available. */
export interface TranslationPlural {
  /** Used when the count is exactly 1. */
  one: string;
  /** Used for every other count, including 0. */
  other: string;
}

/** Makes every property optional, all the way down. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends string ? string : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface Translations {
  common: {
    cancel: string;
    back: string;
    continue: string;
    submit: string;
    done: string;
    close: string;
    dismiss: string;
    confirm: string;
    clear: string;
    delete: string;
    copy: string;
    copied: string;
    /** Joins lists of names and values, e.g. "First Name, Email". */
    listSeparator: string;
  };

  modal: {
    /** Title when neither `settings.title` nor an import identifier is set. */
    defaultTitle: string;
    /** Title derived from the import identifier. `{name}`. */
    titleWithIdentifier: string;
    importComplete: string;
    /** Busy overlay while the review step loads. */
    preparingData: string;
    /** Busy overlay while a file is read. `{filename}`. */
    readingFile: string;
    /** Busy overlay while the import is submitted. */
    finishing: string;
  };

  stepper: {
    ariaLabel: string;
    upload: string;
    sheet: string;
    header: string;
    match: string;
    matchValues: string;
    review: string;
  };

  upload: {
    dropzoneAriaLabel: string;
    dropzoneTitle: string;
    downloadTemplate: string;
    /** The divider between the dropzone and manual entry. */
    or: string;
    manualEntry: string;
    /** `{extension}`, `{accepted}`. */
    unsupportedExtension: string;
  };

  sheet: {
    title: string;
    hint: string;
    /** Data rows in a sheet. */
    rows: TranslationPlural;
    /** `{count}`. */
    columns: string;
  };

  header: {
    title: string;
    hint: string;
  };

  match: {
    title: string;
    hint: string;
    aiChecking: string;
    /** `{changed}` of `{count}` suggestions were changed by the AI matcher. */
    aiRefined: TranslationPlural;
    suggestedCount: TranslationPlural;
    confirmAll: string;
    columnHeading: string;
    importsAsHeading: string;
    statusHeading: string;
    /** Stands in for a blank header. `{number}`. */
    untitledColumn: string;
    noSampleData: string;
    /** `{column}`. */
    selectAriaLabel: string;
    addAsNewField: string;
    doNotImport: string;
    /** Appended to a field's label in the dropdown. */
    requiredSuffix: string;
    /** Appended to a field's label in the dropdown. */
    alreadyMatchedSuffix: string;
    statusCheck: string;
    statusSuggested: string;
    statusConfirmed: string;
    statusIgnored: string;
    /** Banner when required fields are unmapped. `{fields}`. */
    missingRequired: string;
  };

  matchValues: {
    title: string;
    hint: string;
    unmatchedValues: TranslationPlural;
    rows: TranslationPlural;
    /** `{value}`, `{field}`. */
    selectAriaLabel: string;
    leaveEmpty: string;
  };

  review: {
    searchPlaceholder: string;
    searchAriaLabel: string;
    filterAriaLabel: string;
    filterAll: string;
    filterErrors: string;
    clearColumnFilter: string;
    /** The chip shown while filtering to one column's errors. `{field}`. */
    columnErrors: string;
    addRow: string;
    /** `{count}`. */
    selectedCount: string;
    /** `{count}`. */
    rowsWithErrors: string;
    /** `{count}`. */
    rowsWithWarnings: string;
    emptyColumnFilter: string;
    emptyErrors: string;
    emptySearch: string;
    empty: string;
    problemsAriaLabel: string;
    showProblems: string;
    hideProblems: string;
    noProblems: string;
    problemCount: TranslationPlural;
    noProblemsDetail: string;
    /** `{row}`, `{field}`. */
    problemLocation: string;
    deleteTitle: TranslationPlural;
    deleteBody: string;
    deleteConfirm: TranslationPlural;
  };

  export: {
    button: string;
    chooseFormat: string;
    /** `{scope}` is `rows` or `selectedRows`. */
    downloadCsvTitle: string;
    /** `{scope}`. */
    menuHeading: string;
    rows: TranslationPlural;
    selectedRows: TranslationPlural;
  };

  grid: {
    selectAllRows: string;
    deselectAllRows: string;
    /** `{row}`. */
    selectRow: string;
    selectThisRow: string;
    /** `{row}`. */
    deleteRow: string;
    /** `{field}`. */
    columnFilterActive: string;
    /** `{count}`, `{field}`. */
    columnFilter: TranslationPlural;
    levelError: string;
    levelWarning: string;
    levelInfo: string;
    /** The type caption under each column header. Plain `string` columns show none. */
    typeNames: Record<Exclude<FieldTypeName, 'string'>, string>;
  };

  select: {
    search: string;
    searchOrType: string;
    filterAriaLabel: string;
    noMatches: string;
    /** `{value}`. */
    useCustom: string;
  };

  /** Messages shown in the error banner. */
  errors: {
    noData: string;
    /** `{sheet}`, `{count}`, `{max}`. */
    tooManyRows: string;
    cannotSubmit: string;
    cancelled: string;
    /** `{filename}`, `{size}`, `{limit}`. */
    fileTooLarge: string;
    /** `{extension}`. */
    unsupportedFormat: string;
    /** `{filename}`. */
    legacyExcel: string;
    /** `{extension}`. */
    customParserEmpty: string;
    /** `{filename}`. */
    readFailed: string;
    /** `{detail}` is the CSV parser's own message. */
    parseFailed: string;
    emptyFile: string;
    /** `{detail}` is the spreadsheet reader's own message. */
    spreadsheetFailed: string;
    noSheets: string;
    /** `{detail}` is the JSON engine's own message. */
    invalidJson: string;
    jsonNotArray: string;
    jsonMixedShape: string;
  };

  /** Why the submit button is disabled. */
  submit: {
    fixErrors: TranslationPlural;
    allRowsInvalid: string;
    noData: string;
  };

  /** Cell messages from type coercion and the built-in validators. */
  validation: {
    /** `{field}`. */
    required: string;
    /** `{field}`. */
    unique: string;
    /** `{fields}`. */
    uniqueTogether: string;
    /** `{field}`. */
    regexMatch: string;
    /** `{field}`. */
    regexExclude: string;
    /** `{fields}`. */
    requireWith: string;
    /** `{fields}`. */
    requireWithout: string;
    /** `{fields}`. */
    requireWithAll: string;
    /** `{fields}`. */
    requireWithoutAll: string;
    /** `{fields}`. */
    requireWithValues: string;
    /** `{fields}`. */
    requireWithAllValues: string;
    /** `{fields}`. */
    requireWithoutValues: string;
    requiredGeneric: string;
    /** `{min}`. */
    lengthExact: string;
    /** `{min}`, `{max}`. */
    lengthBetween: string;
    /** `{min}`. */
    lengthMin: string;
    /** `{max}`. */
    lengthMax: string;
    lengthInvalid: string;
    /** `{field}`. */
    alphabetical: string;

    number: string;
    /** `{min}`. */
    numberMin: string;
    /** `{max}`. */
    numberMax: string;
    date: string;
    datetime: string;
    time: string;
    /** `{value}`. */
    selectOption: string;
    /** `{values}` is the quoted, joined list; `{count}` its length. */
    multiSelectOptions: TranslationPlural;
    email: string;
    country: string;
    usState: string;
    phone: string;
    /** `{country}`. */
    unknownCountryCode: string;
    ssn: string;
    domain: string;
    subdomains: string;
    url: string;
    /** `{protocols}`. */
    urlProtocol: string;
    /** `{domains}`. */
    urlDomain: string;
    zip9: string;
    zip: string;
    uuid: string;
    /** `{version}`. */
    uuidVersion: string;
  };
}

/** Languages with a dictionary built into the package. */
export type BuiltInLocale = 'en' | 'de' | 'es' | 'it' | 'nl' | 'ja';
