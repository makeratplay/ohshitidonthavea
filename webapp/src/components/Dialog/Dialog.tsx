import { useRef, type ReactNode } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export function Dialog({
  titleId,
  title,
  onClose,
  children,
  sheet = false,
}: {
  titleId: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  sheet?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(true, panel, onClose);

  return (
    <div className={sheet ? 'dialog-backdrop sheet' : 'dialog-backdrop'} role="presentation" onClick={onClose}>
      <div
        ref={panel}
        className={sheet ? 'dialog paper-dialog sheet-panel' : 'dialog paper-dialog'}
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
    </div>
  );
}
