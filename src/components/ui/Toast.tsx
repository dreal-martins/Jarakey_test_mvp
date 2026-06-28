import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToast, type Toast, type ToastKind } from '../../context/ToastContext';

const kindConfig: Record<ToastKind, { className: string; Icon: typeof Info }> = {
  success: {
    className: 'bg-[#1a2740] border border-[#3b8a39]/50 text-[#f0f4ff]',
    Icon: CheckCircle,
  },
  error: {
    className: 'bg-[#1a2740] border border-red-700/50 text-[#f0f4ff]',
    Icon: XCircle,
  },
  info: {
    className: 'bg-[#1a2740] border border-[#243450] text-[#f0f4ff]',
    Icon: Info,
  },
};

const iconColors: Record<ToastKind, string> = {
  success: 'text-[#4da84b]',
  error: 'text-red-400',
  info: 'text-[#8da0bc]',
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  const { className, Icon } = kindConfig[toast.kind];
  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl px-4 py-3 shadow-2xl text-sm font-medium ${className}`}
    >
      <Icon className={`h-4 w-4 mt-0.5 flex-none ${iconColors[toast.kind]}`} />
      <span className="flex-1 text-[#c8d8f0]">{toast.message}</span>
      <button
        onClick={onRemove}
        aria-label="Dismiss"
        className="flex-none text-[#566880] hover:text-[#8da0bc] transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={() => removeToast(t.id)} />
      ))}
    </div>
  );
}
