import type { FilterType, Priority, SortMode, TodoItem } from "./todo-types";

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: "Mare",
  medium: "Medie",
  low: "Mică",
};

export const FILTER_LABELS: Record<FilterType, string> = {
  all: "Toate",
  active: "Active",
  completed: "Finalizate",
  overdue: "Depășite",
};

/** Formats a Date object as local YYYY-MM-DD (never UTC-shifted). */
export function formatLocalISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayLocalISO(): string {
  return formatLocalISO(new Date());
}

/** Returns local YYYY-MM-DD offset by `offsetDays` from today. */
export function getOffsetLocalISO(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatLocalISO(d);
}

/** Parses YYYY-MM-DD into UTC midnight timestamp for DST-safe calendar math. */
function parseISODateToUTCMs(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Date.UTC(year, month - 1, day);
}

export function isTaskOverdue(task: TodoItem, todayISO: string): boolean {
  if (task.completed || !task.dueDate || !todayISO) return false;
  return task.dueDate < todayISO;
}

export function isTaskDueToday(task: TodoItem, todayISO: string): boolean {
  if (task.completed || !task.dueDate || !todayISO) return false;
  return task.dueDate === todayISO;
}

export function getDaysDifference(fromISO: string, toISO: string): number {
  const fromMs = parseISODateToUTCMs(fromISO);
  const toMs = parseISODateToUTCMs(toISO);
  if (fromMs === null || toMs === null) return 0;
  return Math.round((toMs - fromMs) / 86_400_000);
}

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const HEADER_DATE_FORMATTER = new Intl.DateTimeFormat("ro-RO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatHeaderDate(todayISO: string): string {
  const ms = parseISODateToUTCMs(todayISO);
  if (ms === null) return "";
  const formatted = HEADER_DATE_FORMATTER.format(new Date(ms));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatDeadlineLabel(isoDate: string | null, todayISO: string): string {
  if (!isoDate) return "Fără termen";
  const ms = parseISODateToUTCMs(isoDate);
  if (ms === null) return isoDate;

  if (todayISO) {
    const diff = getDaysDifference(todayISO, isoDate);
    const shortDate = SHORT_DATE_FORMATTER.format(new Date(ms));
    if (diff === 0) return `Astăzi (${shortDate})`;
    if (diff === 1) return `Mâine (${shortDate})`;
    if (diff === -1) return `Ieri (${shortDate})`;
  }

  return FULL_DATE_FORMATTER.format(new Date(ms));
}

export function formatOverdueDetail(dueDate: string, todayISO: string): string {
  const daysLate = getDaysDifference(dueDate, todayISO);
  if (daysLate <= 0) return "Depășită";
  if (daysLate === 1) return "Depășită · 1 zi";
  return `Depășită · ${daysLate} zile`;
}

function compareDeadlines(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a.localeCompare(b);
}

export function sortTasks(tasks: TodoItem[], mode: SortMode): TodoItem[] {
  return [...tasks].sort((a, b) => {
    // Active tasks always appear before completed tasks
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (mode === "deadline-priority") {
      const deadlineCmp = compareDeadlines(a.dueDate, b.dueDate);
      if (deadlineCmp !== 0) return deadlineCmp;

      const priorityCmp = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (priorityCmp !== 0) return priorityCmp;
    } else {
      const priorityCmp = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (priorityCmp !== 0) return priorityCmp;

      const deadlineCmp = compareDeadlines(a.dueDate, b.dueDate);
      if (deadlineCmp !== 0) return deadlineCmp;
    }

    return a.createdAt - b.createdAt;
  });
}

export function filterTasks(
  tasks: TodoItem[],
  filter: FilterType,
  todayISO: string
): TodoItem[] {
  switch (filter) {
    case "active":
      return tasks.filter((t) => !t.completed);
    case "completed":
      return tasks.filter((t) => t.completed);
    case "overdue":
      return tasks.filter((t) => isTaskOverdue(t, todayISO));
    case "all":
    default:
      return tasks;
  }
}

export function getFilterCounts(
  tasks: TodoItem[],
  todayISO: string
): Record<FilterType, number> {
  let active = 0;
  let completed = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    } else {
      active += 1;
      if (isTaskOverdue(task, todayISO)) {
        overdue += 1;
      }
    }
  }

  return {
    all: tasks.length,
    active,
    completed,
    overdue,
  };
}

export function createSampleTasks(): TodoItem[] {
  const now = Date.now();
  return [
    {
      id: crypto.randomUUID(),
      title: "Trimite raportul lunar către echipă",
      description: "Verifică cifrele din tabel și atașează prezentarea PDF.",
      priority: "high",
      dueDate: getOffsetLocalISO(-2),
      completed: false,
      createdAt: now - 4000,
      updatedAt: now - 4000,
    },
    {
      id: crypto.randomUUID(),
      title: "Pregătește agenda pentru ședința de proiect",
      description: "Include punctele deschise pentru sprintul următor.",
      priority: "high",
      dueDate: getOffsetLocalISO(0),
      completed: false,
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
    {
      id: crypto.randomUUID(),
      title: "Actualizează documentația API",
      description: "",
      priority: "medium",
      dueDate: getOffsetLocalISO(2),
      completed: false,
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: crypto.randomUUID(),
      title: "Comandă rechizite pentru birou",
      description: "Agende, pixuri și post-it-uri.",
      priority: "low",
      dueDate: getOffsetLocalISO(5),
      completed: false,
      createdAt: now - 1500,
      updatedAt: now - 1500,
    },
    {
      id: crypto.randomUUID(),
      title: "Configurează backup-ul automat",
      description: "Verificat și testat restaurarea.",
      priority: "medium",
      dueDate: getOffsetLocalISO(-1),
      completed: true,
      createdAt: now - 5000,
      updatedAt: now - 1000,
    },
  ];
}
