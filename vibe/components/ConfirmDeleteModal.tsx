"use client";

import { useEffect, useRef } from "react";
import type { TodoItem } from "@/lib/todo-types";
import styles from "./TodoApp.module.css";

interface ConfirmDeleteModalProps {
  task: TodoItem | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function ConfirmDeleteModal({
  task,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!task) return;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, onCancel]);

  if (!task) return null;

  return (
    <div
      className={styles.modalOverlay}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className={styles.modalDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
      >
        <h2 id="confirm-delete-title" className={styles.modalTitle}>
          Confirmare ștergere
        </h2>
        <p id="confirm-delete-description" className={styles.modalBody}>
          Ești sigur că vrei să ștergi sarcina{" "}
          <span className={styles.modalTaskName}>„{task.title}”</span>? Această
          acțiune nu poate fi anulată.
        </p>
        <div className={styles.modalActions}>
          <button
            ref={cancelBtnRef}
            type="button"
            className={styles.secondaryBtn}
            onClick={onCancel}
          >
            Anulează
          </button>
          <button
            type="button"
            className={styles.dangerBtn}
            onClick={() => onConfirm(task.id)}
          >
            Șterge definitiv
          </button>
        </div>
      </div>
    </div>
  );
}
