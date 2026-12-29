import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export function Dialog({
  titleId,
  title,
  onClose,
  children,
  sheet = false,
  fullscreen = false,
  tone = 'light',
}: {
  titleId: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  sheet?: boolean;
  fullscreen?: boolean;
  tone?: 'light' | 'dark';
}) {
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(true, panel, onClose, { closeOnEscape: true });

  const toneClass = tone === 'dark' ? ' dark' : '';
  const backdropClass = fullscreen ? `dialog-backdrop fullscreen${toneClass}` : sheet ? 'dialog-backdrop sheet' : 'dialog-backdrop';
  const panelClass = fullscreen
    ? `dialog paper-dialog fullscreen-panel${toneClass}`
    : sheet
      ? 'dialog paper-dialog sheet-panel'
      : 'dialog paper-dialog';

  return createPortal(
    <div className={backdropClass} role="presentation" onClick={fullscreen ? undefined : onClose}>
      <div
        ref={panel}
        className={panelClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
