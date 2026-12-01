"use client";

import { useState } from "react";
import type { Priority, TodoDraft, TodoItem } from "@/lib/todo-types";
import {
  PRIORITY_LABELS,
  formatDeadlineLabel,
  formatOverdueDetail,
  isTaskDueToday,
  isTaskOverdue,
} from "@/lib/todo-utils";
import { TaskEditorFields } from "./TaskEditorFields";
import styles from "./TodoApp.module.css";

interface TodoItemCardProps {
  task: TodoItem;
  todayISO: string;
  onToggleComplete: (id: string) => void;
  onUpdate: (id: string, draft: TodoDraft) => void;
  onRequestDelete: (task: TodoItem) => void;
}

function getPriorityBadgeClass(priority: Priority): string {
  switch (priority) {
    case "high":
      return styles.badgePriorityHigh;
    case "medium":
      return styles.badgePriorityMedium;
    case "low":
      return styles.badgePriorityLow;
  }
}

export function TodoItemCard({
  task,
  todayISO,
  onToggleComplete,
  onUpdate,
  onRequestDelete,
}: TodoItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);
  const [editPriority, setEditPriority] = useState<Priority>(task.priority);
  const [editDueDate, setEditDueDate] = useState<string | null>(task.dueDate);
  const [editError, setEditError] = useState("");

  const overdue = isTaskOverdue(task, todayISO);
  const dueToday = isTaskDueToday(task, todayISO);

  const startEditing = () => {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate);
    setEditError("");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError("");
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditError("Titlul sarcinii nu poate fi gol.");
      return;
    }

    onUpdate(task.id, {
      title: trimmed,
      description: editDescription.trim(),
      priority: editPriority,
      dueDate: editDueDate,
    });
    setIsEditing(false);
    setEditError("");
  };

  const cardClasses = [
    styles.taskCard,
    overdue ? styles.taskCardOverdue : "",
    task.completed ? styles.taskCardCompleted : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (isEditing) {
    return (
      <li className={cardClasses}>
        <form
          className={styles.editForm}
          onSubmit={handleSave}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              cancelEditing();
            }
          }}
        >
          <div className={styles.inputGroup}>
            <label className={styles.fieldLabel} htmlFor={`edit-title-${task.id}`}>
              Titlu sarcină
            </label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              className={styles.titleInput}
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (editError) setEditError("");
              }}
              autoFocus
            />
            {editError && <p className={styles.fieldError}>{editError}</p>}
          </div>

          <div className={styles.inputGroup}>
            <label
              className={styles.fieldLabel}
              htmlFor={`edit-desc-${task.id}`}
            >
              Detalii (opțional)
            </label>
            <textarea
              id={`edit-desc-${task.id}`}
              className={styles.descriptionInput}
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Adaugă detalii sau notițe..."
            />
          </div>

          <TaskEditorFields
            idPrefix={`edit-${task.id}`}
            priority={editPriority}
            dueDate={editDueDate}
            todayISO={todayISO}
            onPriorityChange={setEditPriority}
            onDueDateChange={setEditDueDate}
          />

          <div className={styles.editActions}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={cancelEditing}
            >
              Anulează
            </button>
            <button type="submit" className={styles.primaryBtn}>
              Salvează
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={cardClasses} data-overdue={overdue ? "true" : "false"}>
      <div className={styles.taskMainRow}>
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Marchează „${task.title}” drept activă`
              : `Marchează „${task.title}” drept finalizată`
          }
          className={`${styles.checkboxBtn} ${
            task.completed ? styles.checkboxBtnChecked : ""
          }`}
          onClick={() => onToggleComplete(task.id)}
        >
          {task.completed && (
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        <div className={styles.taskContent}>
          <div className={styles.taskTitleRow}>
            <span
              className={`${styles.taskTitle} ${
                task.completed ? styles.taskTitleCompleted : ""
              }`}
            >
              {task.title}
            </span>
          </div>

          {task.description && (
            <p className={styles.taskDescription}>{task.description}</p>
          )}

          <div className={styles.taskMetaRow}>
            <span
              className={`${styles.badge} ${getPriorityBadgeClass(
                task.priority
              )}`}
            >
              Prioritate: {PRIORITY_LABELS[task.priority]}
            </span>

            {overdue && task.dueDate && (
              <span className={`${styles.badge} ${styles.badgeOverdue}`}>
                {formatOverdueDetail(task.dueDate, todayISO)}
              </span>
            )}

            {dueToday && (
              <span className={`${styles.badge} ${styles.badgeToday}`}>
                Scadentă astăzi
              </span>
            )}

            {task.completed && (
              <span className={`${styles.badge} ${styles.badgeCompleted}`}>
                Finalizată
              </span>
            )}

            <span
              className={`${styles.deadlineText} ${
                overdue ? styles.deadlineTextOverdue : ""
              }`}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatDeadlineLabel(task.dueDate, todayISO)}
            </span>
          </div>
        </div>

        <div className={styles.taskActions}>
          <button
            type="button"
            className={styles.iconActionBtn}
            onClick={startEditing}
            aria-label={`Editează „${task.title}”`}
          >
            Editează
          </button>
          <button
            type="button"
            className={`${styles.iconActionBtn} ${styles.iconActionDelete}`}
            onClick={() => onRequestDelete(task)}
            aria-label={`Șterge „${task.title}”`}
          >
            Șterge
          </button>
        </div>
      </div>
    </li>
  );
}
