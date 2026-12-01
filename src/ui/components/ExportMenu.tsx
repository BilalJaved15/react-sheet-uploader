/**
 * The review step's export control.
 *
 * A split button: the main half downloads a CSV, which is what almost everyone
 * wants, and the caret opens the other formats. Kept as its own component
 * because it owns the open/closed state and the dismiss listeners.
 */

import { useEffect, useRef, useState } from 'react';
import { EXPORT_FORMATS, type ExportFormat } from '../../core/export';
import { formatMessage, formatPlural } from '../../i18n';
import { useTranslations } from '../../i18n/context';
import { ChevronDownIcon, DownloadIcon } from './Icons';

const FORMATS: ExportFormat[] = ['csv', 'tsv', 'json'];

interface ExportMenuProps {
  /** Rows the download will contain, so the menu can say what it is exporting. */
  rowCount: number;
  /** True when the download is limited to the checked rows. */
  selectionOnly: boolean;
  onExport: (format: ExportFormat) => void;
}

export function ExportMenu({ rowCount, selectionOnly, onExport }: ExportMenuProps) {
  const t = useTranslations();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const scope = formatPlural(
    selectionOnly ? t.export.selectedRows : t.export.rows,
    rowCount,
    { count: rowCount.toLocaleString() },
  );

  return (
    // `data-rsu-escape` tells the modal that Escape belongs to the open menu
    // rather than to closing the whole import. See `UploaderModal`.
    <div className="rsu-export" ref={containerRef} data-rsu-escape={open ? 'true' : undefined}>
      <div className="rsu-export-group">
        <button
          type="button"
          className="rsu-btn rsu-btn--tertiary rsu-export-main"
          title={formatMessage(t.export.downloadCsvTitle, { scope })}
          onClick={() => {
            setOpen(false);
            onExport('csv');
          }}
        >
          <DownloadIcon size={14} />
          {t.export.button}
        </button>
        <button
          type="button"
          className="rsu-btn rsu-btn--tertiary rsu-export-toggle"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t.export.chooseFormat}
          onClick={() => setOpen((previous) => !previous)}
        >
          <ChevronDownIcon size={13} />
        </button>
      </div>

      {open && (
        <div className="rsu-export-menu" role="menu">
          <div className="rsu-export-menu-head">
            {formatMessage(t.export.menuHeading, { scope })}
          </div>
          {FORMATS.map((format) => (
            <button
              key={format}
              type="button"
              className="rsu-export-menu-item"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onExport(format);
              }}
            >
              {EXPORT_FORMATS[format].label}
              <span className="rsu-export-menu-ext">.{EXPORT_FORMATS[format].extension}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
