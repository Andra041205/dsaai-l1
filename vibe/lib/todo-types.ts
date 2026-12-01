export type Priority = "high" | "medium" | "low";

export type FilterType = "all" | "active" | "completed" | "overdue";

export type SortMode = "deadline-priority" | "priority-deadline";

export interface TodoItem {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface TodoDraft {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
}
