import type { Priority, TodoItem } from "./todo-types";
import { getTodayLocalISO } from "./todo-utils";

export const STORAGE_KEY = "vibe-todo-tasks-v1";
const TODOS_EVENT = "vibe-todos-updated";

let cachedRaw: string | null | undefined = undefined;
let cachedTasks: TodoItem[] = [];

function isValidPriority(value: unknown): value is Priority {
  return value === "high" || value === "medium" || value === "low";
}

function isValidTodoItem(value: unknown): value is TodoItem {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    isValidPriority(candidate.priority) &&
    (candidate.dueDate === null || typeof candidate.dueDate === "string") &&
    typeof candidate.completed === "boolean" &&
    typeof candidate.createdAt === "number" &&
    typeof candidate.updatedAt === "number"
  );
}

function parseTodos(raw: string | null): TodoItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTodoItem);
  } catch {
    return [];
  }
}

export function getTodosSnapshot(): TodoItem[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedTasks = parseTodos(raw);
    }
    return cachedTasks;
  } catch {
    return cachedTasks;
  }
}

export function getTodosServerSnapshot(): TodoItem[] | null {
  return null;
}

export function subscribeTodos(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      listener();
    }
  };

  window.addEventListener(TODOS_EVENT, listener);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(TODOS_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function saveTodos(tasks: TodoItem[]): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(tasks);
  cachedRaw = serialized;
  cachedTasks = tasks;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors while keeping in-memory cache updated
  }
  window.dispatchEvent(new Event(TODOS_EVENT));
}

export function getTodaySnapshot(): string {
  if (typeof window === "undefined") return "";
  return getTodayLocalISO();
}

export function getTodayServerSnapshot(): string {
  return "";
}

export function subscribeToday(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleVisibility = () => {
    if (document.visibilityState === "visible") {
      listener();
    }
  };

  const intervalId = window.setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}
