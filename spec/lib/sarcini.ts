export type Prioritate = "mică" | "medie" | "mare";
export type FiltruSarcina = "toate" | "active" | "finalizate" | "depasite";

export interface Sarcina {
  id: string;
  titlu: string;
  prioritate: Prioritate;
  termen: string | null;
  completed: boolean;
  createdAt: number;
}

export interface InputSarcina {
  titlu: string;
  prioritate?: Prioritate;
  termen?: string | null;
}

export type RezultatValidareTitlu =
  | { valid: true; titlu: string }
  | { valid: false; error: string };

export type RezultatValidareInput =
  | { valid: true; data: { titlu: string; prioritate: Prioritate; termen: string | null } }
  | { valid: false; errors: { titlu?: string; prioritate?: string; termen?: string } };

export type RezultatMutatieLista =
  | { ok: true; sarcini: Sarcina[] }
  | { ok: false; error: string };

export interface RezultatDeserializare {
  sarcini: Sarcina[];
  corupteIgnorate: number;
  eroareRadacina: boolean;
}

export interface RezultatCitireStorage {
  sarcini: Sarcina[];
  corupteIgnorate: number;
  eroareRadacina: boolean;
  storageIndisponibil: boolean;
}

export interface RezultatScriereStorage {
  ok: boolean;
  error?: string;
}

export const MAX_TITLU_LENGTH = 120;
export const PRIORITATE_IMPLICITA: Prioritate = "medie";
export const STORAGE_KEY = "todo.sarcini.v1";

const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Formatează data calendaristică locală ca `YYYY-MM-DD`, fără conversie UTC. */
export function getLocalTodayYmd(now: Date = new Date()): string {
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Verifică dacă un string respectă formatul `YYYY-MM-DD` și reprezintă o dată reală în calendar. */
export function isValidCalendarDateYmd(value: string): boolean {
  if (!YMD_PATTERN.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(year, month - 1, day);
  date.setFullYear(year);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/** Determină dacă o sarcină nefinalizată are termenul strict anterior zilei curente locale. */
export function isSarcinaDepasita(
  sarcina: Pick<Sarcina, "completed" | "termen">,
  todayYmd: string,
): boolean {
  return !sarcina.completed && sarcina.termen !== null && sarcina.termen < todayYmd;
}

/** Calculează milisecundele rămase până la următorul `00:00:00.050` în fusul orar local. */
export function msPanaLaMiezulNoptiiLocal(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    50,
  );
  return Math.max(1, nextMidnight.getTime() - now.getTime());
}
