"use client";

import { useState, useSyncExternalStore } from "react";
import type {
  FilterType,
  Priority,
  SortMode,
  TodoDraft,
  TodoItem,
} from "@/lib/todo-types";
import {
  FILTER_LABELS,
  createSampleTasks,
  filterTasks,
  formatHeaderDate,
  getFilterCounts,
  sortTasks,
} from "@/lib/todo-utils";
import {
  getTodayServerSnapshot,
  getTodaySnapshot,
  getTodosServerSnapshot,
  getTodosSnapshot,
  saveTodos,
  subscribeToday,
  subscribeTodos,
} from "@/lib/todo-storage";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { TaskEditorFields } from "./TaskEditorFields";
import { TodoItemCard } from "./TodoItemCard";
import styles from "./TodoApp.module.css";

const FILTERS: FilterType[] = ["all", "active", "completed", "overdue"];

function getEmptyMessage(filter: FilterType): { title: string; text: string } {
  switch (filter) {
    case "active":
      return {
        title: "Nu ai sarcini active",
        text: "Toate sarcinile tale sunt finalizate sau nu ai adăugat încă una.",
      };
    case "completed":
      return {
        title: "Nicio sarcină finalizată încă",
        text: "Bifează o sarcină atunci când o termini pentru a o vedea aici.",
      };
    case "overdue":
      return {
        title: "Nicio sarcină depășită",
        text: "Ești la zi cu toate termenele limită!",
      };
    case "all":
    default:
      return {
        title: "Lista ta este goală",
        text: "Adaugă prima sarcină de mai sus cu o prioritate și un termen limită.",
      };
  }
}

export function TodoApp() {
  const todos = useSyncExternalStore(
    subscribeTodos,
    getTodosSnapshot,
    getTodosServerSnapshot
  );
  const todayISO = useSyncExternalStore(
    subscribeToday,
    getTodaySnapshot,
    getTodayServerSnapshot
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const [filter, setFilter] = useState<FilterType>("all");
  const [sortMode, setSortMode] = useState<SortMode>("deadline-priority");
  const [taskToDelete, setTaskToDelete] = useState<TodoItem | null>(null);

  const isHydrated = todos !== null;
  const allTasks = todos ?? [];
  const counts = getFilterCounts(allTasks, todayISO);
  const visibleTasks = sortTasks(
    filterTasks(allTasks, filter, todayISO),
    sortMode
  );

  const handleAddTask = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError("Introdu un titlu pentru sarcină.");
      return;
    }

    const now = Date.now();
    const newTask: TodoItem = {
      id: crypto.randomUUID(),
      title: trimmed,
      description: description.trim(),
      priority,
      dueDate,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    saveTodos([...allTasks, newTask]);
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate(null);
    setFormError("");
  };

  const handleToggleComplete = (id: string) => {
    const now = Date.now();
    saveTodos(
      allTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: now }
          : task
      )
    );
  };

  const handleUpdateTask = (id: string, draft: TodoDraft) => {
    const now = Date.now();
    saveTodos(
      allTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              title: draft.title,
              description: draft.description,
              priority: draft.priority,
              dueDate: draft.dueDate,
              updatedAt: now,
            }
          : task
      )
    );
  };

  const handleConfirmDelete = (id: string) => {
    saveTodos(allTasks.filter((task) => task.id !== id));
    setTaskToDelete(null);
  };

  const handleLoadSamples = () => {
    saveTodos(createSampleTasks());
  };

  const emptyState = getEmptyMessage(filter);

  return (
    <div className={styles.shell}>
      <main className={styles.container}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.eyebrow}>
              {todayISO ? formatHeaderDate(todayISO) : "Planificator personal"}
            </span>
            <h1 className={styles.title}>Sarcinile mele</h1>
          </div>

          {isHydrated && (
            <div className={styles.statsRow} aria-label="Rezumat sarcini">
              <div className={styles.statPill}>
                <span>Active</span>
                <span className={styles.statPillValue}>{counts.active}</span>
              </div>
              <div className={styles.statPill}>
                <span>Finalizate</span>
                <span className={styles.statPillValue}>{counts.completed}</span>
              </div>
              {counts.overdue > 0 && (
                <div className={`${styles.statPill} ${styles.statPillOverdue}`}>
                  <span>Depășite</span>
                  <span className={styles.statPillValue}>{counts.overdue}</span>
                </div>
              )}
            </div>
          )}
        </header>

        <form
          className={styles.composerCard}
          onSubmit={handleAddTask}
          aria-label="Adaugă o sarcină nouă"
        >
          <div className={styles.composerTopRow}>
            <div className={styles.inputGroup}>
              <input
                type="text"
                className={styles.titleInput}
                placeholder="Ce ai de făcut? (ex: Trimite raportul)"
                aria-label="Titlul sarcinii"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError("");
                }}
              />
              {formError && <p className={styles.fieldError}>{formError}</p>}
            </div>
            <button type="submit" className={styles.primaryBtn}>
              + Adaugă sarcină
            </button>
          </div>

          <input
            type="text"
            className={styles.descriptionInput}
            placeholder="Detalii sau notițe (opțional)"
            aria-label="Detalii sarcină"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <TaskEditorFields
            idPrefix="new-task"
            priority={priority}
            dueDate={dueDate}
            todayISO={todayISO}
            onPriorityChange={setPriority}
            onDueDateChange={setDueDate}
          />
        </form>

        <section className={styles.controlsBar} aria-label="Filtrare și sortare">
          <div
            className={styles.filterTabs}
            role="tablist"
            aria-label="Filtrează sarcinile"
          >
            {FILTERS.map((filterKey) => {
              const isSelected = filter === filterKey;
              const activeClass =
                isSelected && filterKey === "overdue"
                  ? styles.filterTabOverdueActive
                  : isSelected
                    ? styles.filterTabActive
                    : "";

              return (
                <button
                  key={filterKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`${styles.filterTab} ${activeClass}`}
                  onClick={() => setFilter(filterKey)}
                >
                  <span>{FILTER_LABELS[filterKey]}</span>
                  <span className={styles.filterCount}>
                    {isHydrated ? counts[filterKey] : 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.sortWrapper}>
            <label className={styles.sortLabel} htmlFor="sort-mode">
              Sortare:
            </label>
            <select
              id="sort-mode"
              className={styles.sortSelect}
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
            >
              <option value="deadline-priority">
                Termen, apoi prioritate
              </option>
              <option value="priority-deadline">
                Prioritate, apoi termen
              </option>
            </select>
          </div>
        </section>

        {!isHydrated ? (
          <div className={styles.taskList} aria-busy="true">
            <div className={styles.skeletonCard} />
            <div className={styles.skeletonCard} />
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className={styles.emptyCard}>
            <p className={styles.emptyTitle}>{emptyState.title}</p>
            <p className={styles.emptyText}>{emptyState.text}</p>
            {allTasks.length === 0 && (
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handleLoadSamples}
              >
                Încarcă sarcini demonstrative
              </button>
            )}
          </div>
        ) : (
          <ul className={styles.taskList} aria-label="Lista de sarcini">
            {visibleTasks.map((task) => (
              <TodoItemCard
                key={task.id}
                task={task}
                todayISO={todayISO}
                onToggleComplete={handleToggleComplete}
                onUpdate={handleUpdateTask}
                onRequestDelete={setTaskToDelete}
              />
            ))}
          </ul>
        )}
      </main>

      <ConfirmDeleteModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
