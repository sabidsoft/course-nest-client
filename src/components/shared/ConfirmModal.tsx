'use client';

import { useEffect, useRef } from 'react';
import { CircleHelp, TriangleAlert } from 'lucide-react';

export interface Confirmation {
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
}

interface Props {
  action: Confirmation;
  onClose: () => void;
}

export default function ConfirmModal({
  action,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    // Modal Animation
    if (
      !window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {
      dialog.animate(
        [
          {
            opacity: 0,
            transform: 'translateY(12px) scale(0.97)',
          },
          {
            opacity: 1,
            transform: 'translateY(0) scale(1)',
          },
        ],
        {
          duration: 180,
          easing: 'ease-out',
        }
      );
    }

    return () => dialog.close();
  }, []);

  // Close Modal
  function closeModal() {
    dialogRef.current?.close();
    onClose();
  }

  // Confirm Action
  function confirmAction() {
    if (!dialogRef.current?.open) return;

    closeModal();

    action.onConfirm();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onCancel={closeModal}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-heading shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm sm:p-7"
    >
      {/* Icon */}
      <div
        className={`mb-5 grid size-12 place-items-center rounded-full ${
          action.danger
            ? 'bg-red-50 text-danger'
            : 'bg-indigo-50 text-primary'
        }`}
      >
        {action.danger ? (
          <TriangleAlert size={24} />
        ) : (
          <CircleHelp size={24} />
        )}
      </div>

      {/* Title */}
      <h2
        id="confirm-title"
        className="text-xl font-bold"
      >
        {action.title}
      </h2>

      {/* Message */}
      <p
        id="confirm-message"
        className="mt-2 text-sm leading-6 wrap-anywhere text-muted"
      >
        {action.message}
      </p>

      {/* Action Buttons */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={closeModal}
          className="rounded-lg border border-border px-5 py-3 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-primary"
        >
          {action.cancelText ?? 'Cancel'}
        </button>

        <button
          type="button"
          onClick={confirmAction}
          className={`rounded-lg px-5 py-3 text-sm font-semibold text-white ${
            action.danger
              ? 'bg-danger hover:bg-red-700'
              : 'bg-primary hover:bg-primary-hover'
          }`}
        >
          {action.confirmText}
        </button>
      </div>
    </dialog>
  );
}