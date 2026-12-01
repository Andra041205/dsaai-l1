"use client";

import type { Priority } from "@/lib/todo-types";
import { PRIORITY_LABELS, getOffsetLocalISO } from "@/lib/todo-utils";
import styles from "./TodoApp.module.css";

interface TaskEditorFieldsProps {
  idPrefix: string;
  priority: Priority;
  dueDate: string | null;
  todayISO: string;
  onPriorityChange: (priority: Priority) => void;
  onDueDateChange: (dueDate: string | null) => void;
}

const PRIORITIES: Priority[] = ["low", "medium", "high"];

function getActivePriorityClass(priority: Priority): string {
  switch (priority) {
    case "high":
      return styles.priorityBtnActiveHigh;
    case "medium":
      return styles.priorityBtnActiveMedium;
    case "low":
      return styles.priorityBtnActiveLow;
  }
}

export function TaskEditorFields({
  idPrefix,
  priority,
  dueDate,
  todayISO,
  onPriorityChange,
  onDueDateChange,
}: TaskEditorFieldsProps) {
  const tomorrowISO = todayISO ? getOffsetLocalISO(1) : "";
  const dateInputId = `${idPrefix}-deadline`;

  return (
    <div className={styles.fieldsGrid}>
      <div className={styles.fieldBlock}>
        <span className={styles.fieldLabel} id={`${idPrefix}-priority-label`}>
          Prioritate
        </span>
        <div
          className={styles.priorityGroup}
          role="radiogroup"
          aria-labelledby={`${idPrefix}-priority-label`}
        >
          {PRIORITIES.map((option) => {
            const isActive = priority === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isActive}
                className={`${styles.priorityBtn} ${
                  isActive ? getActivePriorityClass(option) : ""
                }`}
                onClick={() => onPriorityChange(option)}
              >
                {PRIORITY_LABELS[option]}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel} htmlFor={dateInputId}>
          Termen limită
        </label>
        <div className={styles.deadlineRow}>
          <input
            id={dateInputId}
            type="date"
            className={styles.dateInput}
            value={dueDate ?? ""}
            onChange={(e) => onDueDateChange(e.target.value || null)}
          />
          {todayISO && (
            <>
              <button
                type="button"
                className={`${styles.quickChip} ${
                  dueDate === todayISO ? styles.quickChipActive : ""
                }`}
                onClick={() => onDueDateChange(todayISO)}
              >
                Astăzi
              </button>
              <button
                type="button"
                className={`${styles.quickChip} ${
                  dueDate === tomorrowISO ? styles.quickChipActive : ""
                }`}
                onClick={() => onDueDateChange(tomorrowISO)}
              >
                Mâine
              </button>
            </>
          )}
          {dueDate && (
            <button
              type="button"
              className={styles.quickChip}
              onClick={() => onDueDateChange(null)}
            >
              Fără termen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
