type ConfirmModalProps = {
  title: string
  message: string
  confirmLabel: string
  pendingLabel?: string
  pending?: boolean
  onCancel: () => void
  onConfirm: () => void
}

const ConfirmModal = ({
  title,
  message,
  confirmLabel,
  pendingLabel,
  pending = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-md rounded-2xl bg-surface p-5 sm:p-6">
        <h2 id="confirm-title" className="text-heading font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
          {title}
        </h2>
        <p className="mt-3 text-size leading-relaxed text-muted">{message}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={pending}
            className="h-11 rounded-xl px-4 text-size font-semibold text-accent hover:bg-hover disabled:opacity-60"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            className="h-11 rounded-xl bg-danger px-4 text-size font-semibold text-white hover:bg-danger-hover disabled:opacity-70"
            onClick={onConfirm}
          >
            {pending && pendingLabel ? pendingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
