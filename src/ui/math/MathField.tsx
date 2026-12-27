/**
 * React-Hülle um <math-field>. Das System-Keyboard wird unterdrückt
 * (inputmode=none); Eingabe kommt vom eigenen Keypad oder einer Hardware-Tastatur.
 */
import { MathfieldElement } from 'mathlive';
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import type { MathfieldCommand } from '@core/plugin/keypad';
import { setupMathLive } from './mathlive-setup';

export interface MathFieldHandle {
  insert(latex: string): void;
  command(cmd: MathfieldCommand): void;
  setValue(latex: string): void;
  getValue(): string;
  /** Was rechts vom Cursor steht. */
  after(): string;
  focus(): void;
}

interface Props {
  readonly initial?: string;
  readonly onChange?: (latex: string) => void;
  readonly onEnter?: () => void;
  readonly ariaLabel: string;
  readonly ref?: Ref<MathFieldHandle>;
  readonly className?: string;
}

export function MathField({ initial = '', onChange, onEnter, ariaLabel, ref, className = '' }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mf = useRef<MathfieldElement | null>(null);
  const cb = useRef({ onChange, onEnter });
  cb.current = { onChange, onEnter };

  useEffect(() => {
    setupMathLive();
    const el = new MathfieldElement();
    // Attribute vor dem Einhängen, Eigenschaften erst danach (MathLive braucht das gemountete Feld)
    el.setAttribute('math-virtual-keyboard-policy', 'manual');
    el.setAttribute('popover-policy', 'off');
    el.setAttribute('smart-fence', 'on');
    el.setAttribute('default-mode', 'math');
    el.setAttribute('aria-label', ariaLabel);
    host.current?.appendChild(el);
    try {
      el.menuItems = [];
    } catch {
      /* ältere MathLive-Versionen */
    }
    el.value = initial;
    el.addEventListener('input', () => cb.current.onChange?.(el.value));
    el.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          cb.current.onEnter?.();
        }
      },
      { capture: true },
    );
    mf.current = el;
    // System-Tastatur auf Touch-Geräten unterdrücken
    const suppress = () => el.shadowRoot?.querySelector('textarea')?.setAttribute('inputmode', 'none');
    requestAnimationFrame(suppress);
    el.addEventListener('focusin', suppress);
    requestAnimationFrame(() => el.focus());
    return () => {
      el.remove();
      mf.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    insert(latex) {
      const el = mf.current;
      if (!el) return;
      el.focus();
      el.insert(latex, { selectionMode: 'placeholder', format: 'latex', focus: true });
      cb.current.onChange?.(el.value);
    },
    command(cmd) {
      const el = mf.current;
      if (!el) return;
      el.focus();
      el.executeCommand(cmd);
      cb.current.onChange?.(el.value);
    },
    setValue(latex) {
      const el = mf.current;
      if (!el) return;
      el.value = latex;
      el.focus();
      el.executeCommand('moveToMathfieldEnd');
      cb.current.onChange?.(el.value);
    },
    getValue: () => mf.current?.value ?? '',
    after: () => { const el = mf.current; return el ? el.getValue(el.position, el.lastOffset, 'latex') : ''; },
    focus: () => mf.current?.focus(),
  }));

  return <div ref={host} className={`rounded-xl border border-accent/60 bg-surface2 ${className}`} />;
}
