
import { AlertTriangle, X } from 'lucide-react'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null

  return (
    <div
      className="admin-dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        className="admin-confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
      >
        <button
          className="admin-dialog-close"
          onClick={onCancel}
          aria-label="Close dialog"
        >
          <X size={19} />
        </button>

        <div className={`admin-dialog-icon ${danger ? 'danger' : ''}`}>
          <AlertTriangle size={25} />
        </div>

        <h3 id="admin-dialog-title">{title}</h3>
        <p>{message}</p>

        <div className="admin-dialog-actions">
          <button
            className="admin-dialog-cancel"
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            className={`admin-dialog-confirm ${danger ? 'danger' : ''}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
