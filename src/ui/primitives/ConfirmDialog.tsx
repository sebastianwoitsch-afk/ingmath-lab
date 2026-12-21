/** Kleine Rückfrage als Bottom-Sheet – daumenfreundlich, ohne Browser-Dialoge. */
import { Button } from './index';

export function ConfirmDialog({ title, text, confirm, cancel, onConfirm, onCancel }: { title: string; text: string; confirm: string; cancel: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" role="dialog" aria-modal="true" aria-label={title} onClick={onCancel}>
      <div className="anim-pop safe-bottom w-full max-w-xl rounded-t-3xl border-t border-line bg-surface p-5" onClick={(e) => e.stopPropagation()}>
        <div className="text-lg font-semibold">{title}</div>
        <p className="mt-1 text-sm text-muted">{text}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button tone="ghost" onClick={onConfirm}>
            {confirm}
          </Button>
          <Button onClick={onCancel} autoFocus>
            {cancel}
          </Button>
        </div>
      </div>
    </div>
  );
}
