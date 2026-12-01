import { useApp } from '../context/AppContext';

export function ToastHost() {
  const { toast, dismissToast } = useApp();
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-4">
      {toast && (
        <div key={toast.id} className="animate-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-xl">
          <span className="flex-1">{toast.message}</span>
          {toast.actionLabel && (
            <button
              type="button"
              className="min-h-11 rounded-lg px-3 font-bold text-[#A5D6A7] hover:bg-white/10"
              onClick={() => {
                toast.onAction?.();
                dismissToast();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
