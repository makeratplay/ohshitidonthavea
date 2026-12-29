import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useFocusTrap(
  active: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
  options?: { closeOnEscape?: boolean; initialFocus?: 'first' | 'none' },
) {
  const onCloseRef = useRef(onClose);
  const optionsRef = useRef(options);
  onCloseRef.current = onClose;
  optionsRef.current = options;

  useEffect(() => {
    if (!active) return;
    const node = ref.current;
    const previously = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const items = () => [...(node?.querySelectorAll<HTMLElement>(FOCUSABLE) || [])].filter((el) => el.tabIndex !== -1 && !el.closest('[aria-hidden="true"]'));
    if (optionsRef.current?.initialFocus !== 'none') items()[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (optionsRef.current?.closeOnEscape === false) return;
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = items();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previously?.focus();
    };
  }, [active, ref]);
}
