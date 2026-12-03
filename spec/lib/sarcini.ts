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

const PRIORITATI_VALIDE: ReadonlySet<string> = new Set<Prioritate>([
  "mică",
  "medie",
  "mare",
]);
const ORDINE_PRIORITATE: Record<Prioritate, number> = {
  mare: 0,
  medie: 1,
  mică: 2,
};
const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isPrioritateValida(value: unknown): value is Prioritate {
  return typeof value === "string" && PRIORITATI_VALIDE.has(value);
}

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

/** Validează titlul unei sarcini: elimină spațiile de la capete și verifică lungimea `1..120` pe text brut. */
export function valideazaTitlu(rawTitlu: string): RezultatValidareTitlu {
  const titlu = rawTitlu.trim();
  if (titlu.length === 0) {
    return { valid: false, error: "Titlul sarcinii este obligatoriu." };
  }
  if (titlu.length > MAX_TITLU_LENGTH) {
    return {
      valid: false,
      error: `Titlul sarcinii nu poate depăși ${MAX_TITLU_LENGTH} de caractere.`,
    };
  }
  return { valid: true, titlu };
}

/** Validează și normalizează datele de intrare ale unei sarcini (titlu, prioritate, termen). */
export function valideazaInputSarcina(input: InputSarcina): RezultatValidareInput {
  const errors: { titlu?: string; prioritate?: string; termen?: string } = {};

  const rezultatTitlu = valideazaTitlu(input.titlu);
  if (!rezultatTitlu.valid) {
    errors.titlu = rezultatTitlu.error;
  }

  const prioritate =
    input.prioritate === undefined ? PRIORITATE_IMPLICITA : input.prioritate;
  if (!isPrioritateValida(prioritate)) {
    errors.prioritate = "Prioritatea selectată nu este validă.";
  }

  const rawTermen = input.termen;
  let termen: string | null = null;
  if (rawTermen !== undefined && rawTermen !== null && rawTermen !== "") {
    if (!isValidCalendarDateYmd(rawTermen)) {
      errors.termen =
        "Termenul trebuie să fie o dată calendaristică validă (YYYY-MM-DD).";
    } else {
      termen = rawTermen;
    }
  }

  if (!rezultatTitlu.valid || !isPrioritateValida(prioritate) || errors.termen) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      titlu: rezultatTitlu.titlu,
      prioritate,
      termen,
    },
  };
}

/** Comparator determinist (AC5): nefinalizate înainte, termen crescător cu null la final, prioritate descrescătoare, createdAt, id. */
export function comparaSarcini(a: Sarcina, b: Sarcina): number {
  if (a.completed !== b.completed) {
    return a.completed ? 1 : -1;
  }

  if (a.termen !== b.termen) {
    if (a.termen === null) {
      return 1;
    }
    if (b.termen === null) {
      return -1;
    }
    return a.termen < b.termen ? -1 : 1;
  }

  const diffPrioritate =
    ORDINE_PRIORITATE[a.prioritate] - ORDINE_PRIORITATE[b.prioritate];
  if (diffPrioritate !== 0) {
    return diffPrioritate;
  }

  if (a.createdAt !== b.createdAt) {
    return a.createdAt - b.createdAt;
  }

  if (a.id === b.id) {
    return 0;
  }
  return a.id < b.id ? -1 : 1;
}

/** Returnează o copie nouă a listei sortată determinist prin `comparaSarcini`. */
export function sorteazaSarcini(sarcini: readonly Sarcina[]): Sarcina[] {
  return [...sarcini].sort(comparaSarcini);
}

function corespundeFiltrului(
  sarcina: Sarcina,
  filtru: FiltruSarcina,
  todayYmd: string,
): boolean {
  switch (filtru) {
    case "toate":
      return true;
    case "active":
      return !sarcina.completed;
    case "finalizate":
      return sarcina.completed;
    case "depasite":
      return isSarcinaDepasita(sarcina, todayYmd);
  }
}

/** Filtrează sarcinile după filtrul activ și garantează ordinea deterministă `AC5`. */
export function filtreazaSarcini(
  sarcini: readonly Sarcina[],
  filtru: FiltruSarcina,
  todayYmd: string,
): Sarcina[] {
  if (filtru === "toate") {
    return sorteazaSarcini(sarcini);
  }
  return sarcini
    .filter((sarcina) => corespundeFiltrului(sarcina, filtru, todayYmd))
    .sort(comparaSarcini);
}

/** Calculează contoarele exacte pentru toate cele 4 filtre de sarcini. */
export function numaraSarciniPeFiltre(
  sarcini: readonly Sarcina[],
  todayYmd: string,
): Record<FiltruSarcina, number> {
  const contoare: Record<FiltruSarcina, number> = {
    toate: sarcini.length,
    active: 0,
    finalizate: 0,
    depasite: 0,
  };

  for (const sarcina of sarcini) {
    if (sarcina.completed) {
      contoare.finalizate += 1;
    } else {
      contoare.active += 1;
      if (isSarcinaDepasita(sarcina, todayYmd)) {
        contoare.depasite += 1;
      }
    }
  }

  return contoare;
}

export function adaugaSarcina(
  sarcini: readonly Sarcina[],
  input: InputSarcina,
  deps?: { id?: string; now?: number }
): { ok: true; sarcini: Sarcina[]; sarcinaNoua: Sarcina } | { ok: false; error: string } {
  const validat = valideazaInputSarcina(input);
  if (!validat.valid) {
    const mesaj =
      validat.errors.titlu ??
      validat.errors.prioritate ??
      validat.errors.termen ??
      "Date invalide pentru sarcină.";
    return { ok: false, error: mesaj };
  }

  const now = deps?.now ?? Date.now();
  const id =
    deps?.id ??
    (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${now}-${Math.random().toString(36).slice(2, 10)}`);

  const sarcinaNoua: Sarcina = {
    id,
    titlu: validat.data.titlu,
    prioritate: validat.data.prioritate,
    termen: validat.data.termen,
    completed: false,
    createdAt: now,
  };

  return {
    ok: true,
    sarcini: sorteazaSarcini([...sarcini, sarcinaNoua]),
    sarcinaNoua,
  };
}

export function comutaFinalizareSarcina(
  sarcini: readonly Sarcina[],
  id: string
): Sarcina[] {
  const actualizate = sarcini.map((s) =>
    s.id === id ? { ...s, completed: !s.completed } : s
  );
  return sorteazaSarcini(actualizate);
}

export function editeazaSarcina(
  sarcini: readonly Sarcina[],
  id: string,
  patch: { titlu: string; prioritate: Prioritate; termen: string | null }
): RezultatMutatieLista {
  const validat = valideazaInputSarcina(patch);
  if (!validat.valid) {
    const mesaj =
      validat.errors.titlu ??
      validat.errors.prioritate ??
      validat.errors.termen ??
      "Date invalide pentru editare.";
    return { ok: false, error: mesaj };
  }

  const actualizate = sarcini.map((s) =>
    s.id === id
      ? {
          ...s,
          titlu: validat.data.titlu,
          prioritate: validat.data.prioritate,
          termen: validat.data.termen,
        }
      : s
  );

  return {
    ok: true,
    sarcini: sorteazaSarcini(actualizate),
  };
}

export function stergeSarcina(
  sarcini: readonly Sarcina[],
  id: string
): Sarcina[] {
  return sarcini.filter((s) => s.id !== id);
}

export const CHEIE_STORAGE_SARCINI = "todo.sarcini.v1";

export type StorageMinimal = Pick<Storage, "getItem" | "setItem">;

export function parseazaSarcina(raw: unknown): Sarcina | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== "string" || obj.id.trim().length === 0) {
    return null;
  }

  if (typeof obj.completed !== "boolean") {
    return null;
  }

  if (typeof obj.createdAt !== "number" || !Number.isFinite(obj.createdAt)) {
    return null;
  }

  let prioritate: Prioritate | null = null;
  if (obj.prioritate === "mică" || obj.prioritate === "mica") {
    prioritate = "mică";
  } else if (obj.prioritate === "medie" || obj.prioritate === "mare") {
    prioritate = obj.prioritate;
  }
  if (!prioritate) {
    return null;
  }

  let termen: string | null = null;
  if (obj.termen !== null && obj.termen !== undefined) {
    if (typeof obj.termen !== "string" || !isValidCalendarDateYmd(obj.termen)) {
      return null;
    }
    termen = obj.termen;
  }

  if (typeof obj.titlu !== "string") {
    return null;
  }
  const titluValidat = valideazaTitlu(obj.titlu);
  if (!titluValidat.valid) {
    return null;
  }

  return {
    id: obj.id,
    titlu: titluValidat.titlu,
    prioritate,
    termen,
    completed: obj.completed,
    createdAt: obj.createdAt,
  };
}

export function deserializaSarcini(rawText: string | null): RezultatDeserializare {
  if (rawText === null) {
    return {
      sarcini: [],
      corupteIgnorate: 0,
      eroareRadacina: false,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      sarcini: [],
      corupteIgnorate: 0,
      eroareRadacina: true,
    };
  }

  if (!Array.isArray(parsed)) {
    return {
      sarcini: [],
      corupteIgnorate: 0,
      eroareRadacina: true,
    };
  }

  const valide: Sarcina[] = [];
  let corupteIgnorate = 0;

  for (const item of parsed) {
    const sarcina = parseazaSarcina(item);
    if (sarcina) {
      valide.push(sarcina);
    } else {
      corupteIgnorate += 1;
    }
  }

  return {
    sarcini: sorteazaSarcini(valide),
    corupteIgnorate,
    eroareRadacina: false,
  };
}

export function citesteSarciniDinStorage(
  storage: StorageMinimal | null | undefined,
  cheie: string = CHEIE_STORAGE_SARCINI
): RezultatCitireStorage {
  if (!storage) {
    return {
      sarcini: [],
      corupteIgnorate: 0,
      eroareRadacina: false,
      storageIndisponibil: true,
    };
  }

  try {
    const raw = storage.getItem(cheie);
    const rez = deserializaSarcini(raw);
    return {
      ...rez,
      storageIndisponibil: false,
    };
  } catch {
    return {
      sarcini: [],
      corupteIgnorate: 0,
      eroareRadacina: false,
      storageIndisponibil: true,
    };
  }
}

export function salveazaSarciniInStorage(
  storage: StorageMinimal | null | undefined,
  sarcini: readonly Sarcina[],
  cheie: string = CHEIE_STORAGE_SARCINI
): RezultatScriereStorage {
  if (!storage) {
    return { ok: false };
  }

  try {
    storage.setItem(cheie, JSON.stringify(sarcini));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}