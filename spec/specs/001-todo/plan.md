# Plan de implementare: Aplicație To-Do (`001-todo`)

Acest plan detaliază arhitectura, structura fișierelor, contractele funcțiilor pure din `lib/sarcini.ts`, acoperirea criteriilor de acceptare (**AC1–AC21**) și a cazurilor limită (**4.1–4.5**), precum și riscurile tehnice identificate pentru proiectul curent (`Next.js 16.4.6`, `React 19.3.0`, `Vitest 5.1.2`).

---

## 1. Abordarea tehnică

### 1.1 Separarea strictă între Server Shell, domeniu pur și Client Components
Conform ghidurilor din `node_modules/next/dist/docs/01-app/` (`05-server-and-client-components.md`, `use-client.md`, `server-and-client-boundary.md`, `cacheComponents.md`, `08-caching.md`, `preserving-ui-state.md`):

1. **Server Component shell (`app/page.tsx` și `app/layout.tsx`)**:
   - `next.config.ts` are activate `cacheComponents: true` și `partialPrefetching: true`. În acest mod, Next.js prerenderează automat shell-ul static la build time (Partial Prerendering / PPR).
   - Conform `08-caching.md` (*Random values and timestamps*), apelarea `new Date()`, `Date.now()` sau `crypto.randomUUID()` în timpul randării unui Server Component fără `await connection()` + `<Suspense>` sau `'use cache'` declanșează erori/avertismente de tip `blocking-prerender-current-time` / `blocking-prerender-random`.
   - De aceea, `app/page.tsx` rămâne **Server Component pur static** (nu citește `localStorage`, nu calculează data curentă, nu generează ID-uri) și randează doar structura statică a paginii plus componenta client `TodoApp`.
2. **Client Component boundary (`app/components/TodoApp.tsx`)**:
   - Directiva `'use client'` se plasează exclusiv la începutul fișierului `app/components/TodoApp.tsx` (punctul de intrare din Server Component). Componentele copil importate doar din graficul client (ex. `TodoItem.tsx`) nu necesită obligatoriu `'use client'`, dar beneficiază de același grafic client.
   - **Deoarece un Client Component este prerenderat pe server la HTML inițial și hidratat în browser** (`server-and-client-boundary.md`), starea inițială la prima randare trebuie să fie identică pe server și client (fără acces la `window`/`localStorage` și fără `new Date()` în `useState(...)` inițial), pentru a evita erorile de *hydration mismatch* sau înghețarea datei de la build time.
   - Încărcarea din `localStorage` și calculul datei locale curente (`todayYmd`) se execută în `useEffect` după montare/hidratare (cu o stare inițială clară până la hidratare, astfel încât să nu existe flash fals de „listă goală” înainte de citirea `localStorage`).
   - Pentru trecerea orei `00:00:00` locale fără refresh (`4.2`), un `useEffect` dedicat programează un `setTimeout` până la următorul miez al nopții local și ascultă evenimentele `visibilitychange` / `focus`, cu cleanup complet. Acest model este compatibil cu React `<Activity>` folosit de `cacheComponents: true` (`preserving-ui-state.md`), unde efectele sunt curățate când ruta devine `"hidden"` și repornite la revenire.
3. **Modul de domeniu pur (`lib/sarcini.ts`)**:
   - Fără importuri din `react`, `next/*` sau API-uri globale de DOM/browser obligatorii.
   - Funcțiile de stocare acceptă interfața abstractă `Pick<Storage, 'getItem'> | null` / `Pick<Storage, 'setItem'> | null`, permițând testarea unitară completă în `vitest` cu `environment: "node"` (configurat în `vitest.config.ts`).
   - Toate operațiile asupra listei sunt imutabile și întorc liste deja sortate conform **AC5**.
4. **Securitate și tratare text (`4.4`)**:
   - Titlurile sunt păstrate și validate ca text brut (`plain text`, max 120 caractere după `trim()`).
   - Randarea se face exclusiv prin interpolare JSX (`{sarcina.titlu}`), fără `dangerouslySetInnerHTML`, `innerHTML` sau parsare HTML, garantând escaparea automată de către React.

### 1.2 Decizii pentru întrebările deschise din `spec.md` (Secțiunea 6)
1. **Spații albe la capete**: `trim()` se aplică înainte de verificarea lungimii (`1..120`) și înainte de salvare.
2. **Departajare la egalitate completă în sortare**: ordine stabilă după `createdAt` crescător (cea creată mai devreme prima), apoi `id` crescător.
3. **Ordinea sarcinilor finalizate**: folosesc aceeași sub-sortare deterministă (termen crescător, fără termen la final, prioritate descrescătoare).
4. **Actualizarea stării „depășită” la `00:00` fără refresh**: se actualizează automat prin timer calculat până la următorul `00:00:00` local + re-verificare la `visibilitychange`/`focus`, precum și la orice reîncărcare.
5. **Date parțial invalide în `localStorage`**: se păstrează sarcinile valide, se ignoră intrările corupte și se afișează un banner informativ discret (închizibil) fără a bloca aplicația.
6. **Persistența filtrului activ**: revine la `Toate` la reîncărcarea paginii (**AC17**: `Toate (implicit)`).
7. **UX pentru editare și confirmare ștergere**: editare inline și confirmare inline în rândul sarcinii; inițierea editării sau ștergerii pe o sarcină închide automat orice altă editare sau confirmare deschisă (`4.5`), prevenind stările inconsistente sau confirmările orfane.

---

## 2. Fișierele implicate

| Fișier | Tip | Responsabilitate |
| --- | --- | --- |
| `lib/sarcini.ts` | Nou (TS pur) | Tipuri de domeniu, constante, validări, logică de date calendaristice locale, sortare, filtrare, tranziții CRUD imutabile și parsare/persistență rezilientă `localStorage`. |
| `lib/sarcini.test.ts` | Nou (Vitest) | Suită de teste unitare în `environment: "node"` pentru toate funcțiile pure, regulile **AC1–AC21** și cazurile limită **4.1–4.5**. |
| `app/components/TodoApp.tsx` | Nou (`'use client'`) | Containerul interactiv principal: stare React, hidratare sigură din `localStorage`, actualizare `todayYmd` la `00:00`, formular creare (`AC1–AC4`), filtre (`AC17–AC19`), gestionare exclusivă `editingId` / `deletingId`, mesaje de avertizare storage. |
| `app/components/TodoItem.tsx` | Nou (Client module) | Rândul unei sarcini: mod vizualizare (checkbox accesibil, titlu text simplu, etichetă prioritate, termen, indicator textual + vizual „Depășită”), mod editare inline (`AC9–AC11`) și confirmare ștergere inline (`AC12–AC13`). |
| `app/page.tsx` | Modificat (Server Component) | Shell static prerenderabil (titlu pagină, container principal) care montează `<TodoApp />`, compatibil cu `cacheComponents: true`. |
| `app/layout.tsx` | Modificat (Server Component) | Actualizare `lang="ro"` și `metadata` (`title`, `description`) pentru aplicația To-Do. |
| `app/page.module.css` / `app/globals.css` | Modificat (CSS) | Stiluri accesibile, responsive, diferențiere vizuală non-cromatică pentru sarcini finalizate și depășite, stări focus/eroare și confirmare inline. |

---

## 3. Funcțiile pure din `lib/sarcini.ts` și semnăturile lor

### Tipuri și constante publice
```ts
export type Prioritate = "mică" | "medie" | "mare";
export type FiltruSarcina = "toate" | "active" | "finalizate" | "depasite";

export interface Sarcina {
  id: string;
  titlu: string;
  prioritate: Prioritate;
  termen: string | null; // Format calendaristic local 'YYYY-MM-DD' sau null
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
```

### Semnăturile funcțiilor pure

1. **Date calendaristice locale și stare „depășită” (`AC14`, `AC16`, `4.1`, `4.2`)**:
   - `getLocalTodayYmd(now?: Date): string`
     Construiește `YYYY-MM-DD` din `getFullYear()`, `getMonth() + 1`, `getDate()` în fusul orar local (fără conversie UTC).
   - `isValidCalendarDateYmd(value: string): boolean`
     Verifică formatul strict `/^\d{4}-\d{2}-\d{2}$/` și existența reală a datei în calendar (ex. respinge `2026-02-30`).
   - `isSarcinaDepasita(sarcina: Pick<Sarcina, "completed" | "termen">, todayYmd: string): boolean`
     Returnează `true` strict când `!sarcina.completed && sarcina.termen !== null && sarcina.termen < todayYmd`.
   - `msPanaLaMiezulNoptiiLocal(now?: Date): number`
     Calculează milisecundele rămase până la următorul `00:00:00.050` local pentru programarea actualizării automate la schimbarea zilei.

2. **Validare input (`AC1`, `AC2`, `AC3`, `AC10`, `4.4`, `4.5`)**:
   - `valideazaTitlu(rawTitlu: string): RezultatValidareTitlu`
     Aplică `trim()`, respinge titlu gol / doar spații albe și titlu cu lungime `> 120` caractere (măsurată pe textul brut, ne-escapat HTML); acceptă lungimi `1..120`.
   - `valideazaInputSarcina(input: InputSarcina): RezultatValidareInput`
     Validează `titlu`, normalizează `prioritate` (implicit `"medie"`, respinge valori din afara `mică | medie | mare`) și normalizează `termen` (`""`, `null`, `undefined` devin `null`; altfel cere `isValidCalendarDateYmd`).

3. **Sortare și filtrare (`AC5`, `AC6`, `AC17`, `AC18`, `4.1`, `4.5`)**:
   - `comparaSarcini(a: Sarcina, b: Sarcina): number`
     Comparator determinist: (1) `completed === false` înaintea `completed === true`; (2) `termen` crescător cu `null` la final; (3) `prioritate` descrescător (`mare > medie > mică`); (4) `createdAt` crescător, apoi `id` crescător.
   - `sorteazaSarcini(sarcini: readonly Sarcina[]): Sarcina[]`
     Returnează o copie nouă sortată prin `comparaSarcini` fără a muta intrarea.
   - `filtreazaSarcini(sarcini: readonly Sarcina[], filtru: FiltruSarcina, todayYmd: string): Sarcina[]`
     Filtrează după `"toate" | "active" | "finalizate" | "depasite"` și garantează păstrarea ordinii din `sorteazaSarcini`.
   - `numaraSarciniPeFiltre(sarcini: readonly Sarcina[], todayYmd: string): Record<FiltruSarcina, number>`
     Calculează contoarele pentru cele 4 filtre.

4. **Tranziții CRUD imutabile (`AC4`, `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC13`)**:
   - `adaugaSarcina(sarcini: readonly Sarcina[], input: InputSarcina, deps?: { id?: string; now?: number }): { ok: true; sarcini: Sarcina[]; sarcinaNoua: Sarcina } | { ok: false; error: string }`
     Validează `input`, creează sarcina cu `completed: false`, o adaugă și returnează lista resortată.
   - `comutaFinalizareSarcina(sarcini: readonly Sarcina[], id: string): Sarcina[]`
     Inversează `completed` pentru sarcina cu `id` și resortează lista.
   - `editeazaSarcina(sarcini: readonly Sarcina[], id: string, patch: { titlu: string; prioritate: Prioritate; termen: string | null }): RezultatMutatieLista`
     Validează `patch` cu aceleași reguli ca la creare, actualizează sarcina (inclusiv adăugare/ștergere `termen`) și resortează lista.
   - `stergeSarcina(sarcini: readonly Sarcina[], id: string): Sarcina[]`
     Elimină sarcina cu `id` și returnează lista rezultată.

5. **Parsare defensivă și adaptoare `localStorage` (`AC20`, `AC21`, `4.3`)**:
   - `parseazaSarcina(raw: unknown, fallbackCreatedAt?: number): Sarcina | null`
     Validează strict structura unui element din storage (`id` string nevid, `titlu` valid `1..120`, `prioritate` validă, `termen` `null` sau dată calendaristică validă, `completed` boolean strict); întoarce `null` pentru obiecte invalide fără excepții.
   - `deserializaSarcini(rawJson: string | null): RezultatDeserializare`
     Parsează JSON-ul în siguranță (`try/catch`), verifică dacă rădăcina este array, filtrează elementele invalide prin `parseazaSarcina`, numără `corupteIgnorate` și returnează lista sortată.
   - `citesteSarciniDinStorage(storage: Pick<Storage, "getItem"> | null, key?: string): RezultatCitireStorage`
     Citește din `storage` protejat în `try/catch` (`SecurityError` / storage indisponibil).
   - `salveazaSarciniInStorage(storage: Pick<Storage, "setItem"> | null, sarcini: readonly Sarcina[], key?: string): RezultatScriereStorage`
     Serializează și scrie în `storage` protejat în `try/catch` (`QuotaExceededError` / `SecurityError`).

---

## 4. Acoperirea criteriilor de acceptare (AC) și a cazurilor limită prin teste

> **Notă de infrastructură**: `vitest.config.ts` rulează cu `environment: "node"` și `package.json` nu include `@testing-library/react`, `jsdom` sau Playwright. Astfel:
> - **Logica de domeniu, validările, sortarea, filtrarea, datele locale și persistența `localStorage`** (cu mock de `Storage`) sunt testate automat în `lib/sarcini.test.ts` (`npm test`).
> - **Comportamentul strict de UI/DOM în browser** (atribute HTML, focus/anulare vizuală, absența `window.confirm`, CSS/etichetă non-cromatică, reîncărcare reală a paginii, build `cacheComponents`) este acoperit prin verificări de compilare (`npm run build`, `npm run lint`) și un protocol manual de verificare în browser (sau teste E2E viitoare cu Playwright).

### Matricea AC → Teste automate (`lib/sarcini.test.ts`) + Verificare UI

| AC / Edge Case | Acoperire automată în `lib/sarcini.test.ts` | Verificare UI / Browser |
| --- | --- | --- |
| **AC1** (câmpuri, prioritate implicită `medie`, termen opțional) | `adaugaSarcina`: fără `prioritate` și fără `termen` creează sarcină cu `prioritate: "medie"`, `termen: null`. | Prezență câmp titlu, `<select>` cu `mică/medie/mare` preselectat pe `medie`, `<input type="date">`. |
| **AC2** (titlu gol / doar spații blocat) | `valideazaTitlu` și `adaugaSarcina` pe `""`, `"   "`, `"\t\n "` returnează `valid: false` / `ok: false` și nu modifică lista. | Mesaj de eroare vizibil (`role="alert"`), formularul nu creează sarcină. |
| **AC3** (titlu > 120 respins, exact 120 acceptat) | `valideazaTitlu` și `adaugaSarcina` cu 120 caractere (`"a".repeat(120)`) acceptate integral; 121 caractere respinse cu eroare explicită. | Validare la submit cu mesaj explicit pentru `> 120` și acceptare exact la `120`. |
| **AC4** (`completed = false`, poziție sortată, reset formular) | `adaugaSarcina` setează `completed: false` și inserează sarcina la poziția sortată corectă. | După submit valid, câmpurile revin la `""`, `"medie"`, `""`. |
| **AC5** (reguli de sortare în 3 niveluri) | `sorteazaSarcini` + `comparaSarcini`: nefinalizate înaintea finalizatelor; termen crescător cu `null` la final; la același termen `mare > medie > mică`; egalitate completă stabilă. | Lista randată păstrează ordinea întoarsă de `sorteazaSarcini`. |
| **AC6** (resortare automată la adăugare, editare, toggle) | Test combinat pe `adaugaSarcina`, `editeazaSarcina` (schimbare termen/prioritate) și `comutaFinalizareSarcina` verificând noua poziție în listă. | Reordonare imediată în DOM la fiecare acțiune. |
| **AC7** (marcare finalizată) | `comutaFinalizareSarcina` trece `completed` din `false` în `true` și mută sarcina în grupul finalizatelor. | Control checkbox accesibil (`aria-label`) + clasă vizuală de finalizare (`line-through`). |
| **AC8** (anulare finalizare + revenire „depășită”) | `comutaFinalizareSarcina` pe o sarcină finalizată cu termen trecut o trece la `completed: false`, o repoziționează sus și `isSarcinaDepasita` redevine `true`. | Eliminare stilizare finalizată și reapariția etichetei „Depășită”. |
| **AC9** (editare titlu, prioritate, adăugare/ștergere termen) | `editeazaSarcina` actualizează titlu, prioritate, adaugă termen (`null -> "2026-12-10"`) și șterge termen (`"2026-12-10" -> null`). | Buton „Editează” deschide formularul inline cu valorile curente. |
| **AC10** (validare la editare + resortare + recalculare depășită) | `editeazaSarcina` respinge titlu gol / `> 120` păstrând lista nemodificată; la modificare validă resortează și `isSarcinaDepasita` reflectă noul termen. | Eroare inline la editare invalidă; actualizare imediată a badge-ului „Depășită”. |
| **AC11** (anulare editare) | `TodoApp` păstrează sarcinile neatinse (nicio mutație apelată); test de imutabilitate a listei originale la eșec/neaplicare. | Buton „Anulează” închide modul editare fără modificări. |
| **AC12** (confirmare în pagină fără `window.confirm`/`alert`) | *(Logică de exclusivitate a stării de UI verificabilă separat dacă se extrage helper, altfel verificată în UI).* | Clic pe „Șterge” deschide confirmarea inline cu „Confirmă ștergerea” și „Anulează”; niciun apel la `window.confirm`/`window.alert`. |
| **AC13** (confirmare vs. anulare ștergere + update `localStorage`) | `stergeSarcina` elimină doar `id`-ul țintă și `salveazaSarciniInStorage` persistă noua listă; fără apel, lista rămâne neschimbată. | Confirmarea șterge din DOM și storage; anularea închide confirmarea și păstrează rândul. |
| **AC14** (definiție exactă „depășită”) | `isSarcinaDepasita` cu `completed: false`, termen `< todayYmd` -> `true`. | Evidențiere activă în UI pentru aceste sarcini. |
| **AC15** (evidențiere distinctă nu doar prin culoare) | *(Stare calculată de `isSarcinaDepasita`)* | Badge textual vizibil „Depășită” + icon/bordură distinctă în `TodoItem`. |
| **AC16** (cazuri care NU sunt depășite) | `isSarcinaDepasita`: `completed: true` cu termen trecut -> `false`; `termen: null` -> `false`; `termen === todayYmd` -> `false`. | Fără eticheta „Depășită” pe aceste sarcini. |
| **AC17** (4 filtre mutual exclusive, `Toate` implicit) | `numaraSarciniPeFiltre` și `filtreazaSarcini` acoperă toate cele 4 valori `FiltruSarcina`. | Grup de filtre cu `aria-pressed` / stare activă clară, inițial pe `Toate`. |
| **AC18** (subset exact și ordine păstrată pe fiecare filtru) | `filtreazaSarcini` pentru `"toate"`, `"active"` (include depășite), `"finalizate"`, `"depasite"`, verificând atât subsetul cât și ordinea AC5. | Afișare exactă a subsetului în pagină. |
| **AC19** (stare goală clară) | `filtreazaSarcini` întoarce `[]` pentru listă goală sau filtru fără potriviri fără excepții. | Mesaj informativ contextual pentru lista goală și pentru fiecare filtru fără rezultate. |
| **AC20** (salvare imediată în `localStorage` la orice mutație) | `salveazaSarciniInStorage` cu mock `Storage` verifică serializarea exactă după creare, toggle, editare, ștergere. | Verificare `localStorage.getItem("todo.sarcini.v1")` în DevTools după fiecare acțiune și refresh. |
| **AC21** (restaurare completă la reload + recalculare depășită + sortare) | `citesteSarciniDinStorage` + `deserializaSarcini` restaurează `id`, `titlu`, `prioritate`, `termen`, `completed` într-o ordine nesortată din storage și întoarce lista sortată. | Refresh complet (`F5`) păstrează sarcinile și recalculează starea „Depășită”. |
| **Edge 4.1 & 4.2** (termenul de azi, `00:00`, fus orar local) | `getLocalTodayYmd` testat cu date locale aproape de miezul nopții (`23:59:59` vs `00:00:00`); `isSarcinaDepasita` pentru `azi - 1`, `azi`, `azi + 1`; `msPanaLaMiezulNoptiiLocal`. | Verificare schimbare dată locală / trecere peste `00:00`. |
| **Edge 4.3** (JSON corupt, tip greșit, elemente parțial invalide, storage indisponibil / `QuotaExceededError`) | `deserializaSarcini` pe JSON invalid (`"{bad"`), rădăcină non-array (`{}` / `123` / `"x"` / `null`), array mixt (valide + titlu `> 120`, prioritate invalidă, dată `2026-02-30`, `completed: "true"`); `citesteSarciniDinStorage` / `salveazaSarciniInStorage` cu mock care aruncă `SecurityError` / `QuotaExceededError` sau `storage = null`. | Aplicația pornește fără crash, păstrează sarcinile valide și afișează avertizare neblocantă. |
| **Edge 4.4** (titlu cu HTML/script + limită 120 pe text brut) | `valideazaTitlu` și `adaugaSarcina` cu `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>` și 120 de caractere conținând `<` și `>` (`"<" + "a".repeat(118) + ">"` acceptat la 120, nu expandat la `&lt;`). | În browser, tagurile apar ca text literal, fără execuție de script sau formatare HTML. |
| **Edge 4.5** (spații, `1/120/121`, egalitate, filtru restrâns, editare/ștergere exclusivă) | `valideazaTitlu` (`" "`, `"a"`, 120, 121); `sorteazaSarcini` pe egalitate completă; `filtreazaSarcini` după mutarea unei sarcini din `"active"` în finalizate sau din `"depasite"` în viitor. | În browser, inițierea ștergerii pe sarcina B închide editarea/confirmarea deschisă pe sarcina A. |

---

## 5. Riscuri și măsuri de mitigare

1. **Hydration mismatch în Next.js cu `cacheComponents: true`**:
   - *Risc*: Citirea `localStorage` sau calculul lui `new Date()` în timpul randării inițiale a `TodoApp` produce HTML diferit între prerenderul/SSR-ul de pe server și prima hidratare din browser (mai ales dacă serverul prerenderează la altă dată calendaristică).
   - *Mitigare*: Prima randare folosește stare deterministă (`sarcini = []`, `todayYmd = null`, `hydrated = false`), iar citirea din `localStorage` și calculul `getLocalTodayYmd()` rulează strict în `useEffect`. `app/page.tsx` rămâne complet static.
2. **Decalaj de fus orar UTC vs. local la compararea termenului (`4.2`)**:
   - *Risc*: Utilizarea `new Date("2026-12-01")` sau `date.toISOString().slice(0, 10)` interpretează/convertește în UTC și poate decala ziua cu ±1 zi în jurul orei `00:00` locale.
   - *Mitigare*: Termenele sunt stocate și comparate exclusiv ca stringuri calendaristice `YYYY-MM-DD`, iar ziua curentă este construită cu `getFullYear()`, `getMonth() + 1`, `getDate()` locale. Validarea existenței datei (`2026-02-30`) folosește constructorul local `new Date(year, month - 1, day)`.
3. **Erori de build `cacheComponents` (`blocking-prerender-current-time` / `blocking-prerender-random`)**:
   - *Risc*: Folosirea accidentală a `Date.now()` sau `crypto.randomUUID()` în `app/page.tsx` sau într-o funcție apelată la prerender pe server oprește build-ul.
   - *Mitigare*: Generarea de `id` (`crypto.randomUUID()` cu fallback) și `createdAt` (`Date.now()`) au loc exclusiv în handlere de evenimente din Client Component (sau sunt injectate prin `deps` în testele pure), niciodată la randare pe server. Verificare obligatorie prin `npm run build`.
4. **Lipsa testelor automate de DOM/browser în setup-ul curent**:
   - *Risc*: `vitest.config.ts` are `environment: "node"` și nu există React Testing Library sau Playwright instalate; regresiile strict vizuale/de interacțiune (ex. reset formular, `aria-pressed`, absența `window.confirm`, stilizarea `line-through` și badge-ul „Depășită”) nu sunt prinse de `npm test`.
   - *Mitigare*: Maximizăm acoperirea în `lib/sarcini.ts` (toate regulile de business, validare, sortare, filtrare, persistență), rulăm `npm run lint` și `npm run build`, și executăm o verificare manuală completă în browser (sau propunem ulterior adăugarea `jsdom`/Playwright dacă se dorește automatizare E2E).
5. **Stări inconsistente între acțiuni concurente pe rânduri diferite (`4.5`)**:
   - *Risc*: Deschiderea editării pe o sarcină în timp ce o confirmare de ștergere este deschisă pe alta (sau ștergerea/filtrarea unei sarcini aflate în editare) poate lăsa ID-uri orfane în stare.
   - *Mitigare*: Păstrăm `editingId: string | null` și `deletingId: string | null` centralizate în `TodoApp`, mutual exclusive (setarea uneia o resetează pe cealaltă și resetează `deletingId`/`editingId` când sarcina respectivă nu mai există).
6. **Stocare coruptă sau blocată în browser (`4.3`)**:
   - *Risc*: JSON invalid în `localStorage`, date injectate manual cu câmpuri lipsă/gresite sau modul privat strict (`SecurityError` / `QuotaExceededError`) pot arunca excepții neprinse.
   - *Mitigare*: `parseazaSarcina`, `deserializaSarcini`, `citesteSarciniDinStorage` și `salveazaSarciniInStorage` tratează fiecare caz defensiv fără `throw`, păstrează elementele valide și afișează o notificare neblocantă utilizatorului.
