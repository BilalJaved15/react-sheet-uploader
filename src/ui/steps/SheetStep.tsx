import { formatMessage, formatPlural } from '../../i18n';
import { useTranslations } from '../../i18n/context';
import type { ParsedSheet } from '../../parsers';

interface SheetStepProps {
  sheets: ParsedSheet[];
  selected: string | null;
  onSelect: (name: string) => void;
}

export function SheetStep({ sheets, selected, onSelect }: SheetStepProps) {
  const t = useTranslations();
  return (
    <>
      <h3 className="rsu-section-title">{t.sheet.title}</h3>
      <p className="rsu-section-hint">{t.sheet.hint}</p>

      <div className="rsu-choice-list">
        {sheets.map((sheet) => {
          const dataRows = Math.max(0, sheet.rows.length - 1);
          return (
            <button
              key={sheet.name}
              type="button"
              className={`rsu-choice${selected === sheet.name ? ' rsu-choice--selected' : ''}`}
              onClick={() => onSelect(sheet.name)}
            >
              <span className="rsu-choice-name">{sheet.name}</span>
              <span className="rsu-choice-meta">
                {formatPlural(t.sheet.rows, dataRows, { count: dataRows.toLocaleString() })} ·{' '}
                {formatMessage(t.sheet.columns, {
                  count: (sheet.rows[0]?.length ?? 0).toLocaleString(),
                })}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
