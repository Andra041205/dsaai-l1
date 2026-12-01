# Task-uri de implementare: Aplicație To-Do (`001-todo`)

Acest document împarte [plan.md](file:///C:/Users/Andra/DSAAI/dsaai-l1/spec/specs/001-todo/plan.md) în task-uri executabile de **5–15 minute**, în ordine **TDD (testele înaintea implementării)** pentru întreg modulul de domeniu `lib/sarcini.ts`, urmate de componentele UI React/Next.js, stilizare, verificare UI și poarta finală de validare (`npm test`, `npm run lint`, `npm run build`).

> **Convenție TDD**: Pentru `T001`–`T010`, fiecare pas **Red** adaugă testele în `lib/sarcini.test.ts` și verifică eșecul așteptat înainte de implementare; pasul **Green** imediat următor implementează funcțiile corespunzătoare în `lib/sarcini.ts` până când testele trec.

---

## Rezumat rapid

| Fază | Task-uri | Durată estimată |
| --- | --- | --- |
| 1. Date locale, stare „depășită” și validări (TDD) | `T001` – `T004` | ~40 min |
| 2. Sortare, filtrare și tranziții CRUD (TDD) | `T005` – `T008` | ~45 min |
| 3. Parsare defensivă și persistență `localStorage` (TDD) | `T009` – `T010` | ~25 min |
| 4. Componente UI, shell Server Component și CSS | `T011` – `T015` | ~60 min |
| 5. Verificare UI în browser și poarta finală automată | `T016` – `T017` | ~20 min |

---

## Faza 1: Date locale, stare „depășită” și validări (TDD)

### [x] `T001` — [Red] Teste unitare pentru date calendaristice locale și stare „depășită”
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.test.ts` *(nou)*
- **AC-uri / Cazuri limită acoperite**: `AC14`, `AC16`, `Edge 4.1`, `Edge 4.2`
- **Descriere**:
  - Creează fișierul `lib/sarcini.test.ts` (rulând în `vitest`, `environment: "node"`).
  - Adaugă suita de teste pentru:
    - `getLocalTodayYmd`: formatare `YYYY-MM-DD` în fusul orar local la `23:59:59` și `00:00:00` (fără decalaj UTC).
    - `isValidCalendarDateYmd`: acceptă date valide (`"2026-12-01"`, `"2024-02-29"`), respinge formate invalide (`"01-12-2026"`, `"2026/12/01"`, `""`) și date calendaristice inexistente (`"2026-02-30"`, `"2026-04-31"`).
    - `isSarcinaDepasita`: `true` doar pentru `completed: false` cu `termen < todayYmd`; `false` pentru `termen === todayYmd` (`4.1`), `termen > todayYmd`, `termen: null` și `completed: true` cu termen în trecut (`AC16`).
    - `msPanaLaMiezulNoptiiLocal`: returnează un interval pozitiv până la următorul `00:00:00.050` local.
- **Cum se verifică**:
  - Rulează `npm test` (sau `npx vitest run lib/sarcini.test.ts`).
  - **Rezultat așteptat (Red)**: testele eșuează deoarece `lib/sarcini.ts` nu există încă.

### [x] `T002` — [Green] Tipuri publice, constante și funcții pentru date locale și stare „depășită”
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.ts` *(nou)*
- **AC-uri / Cazuri limită acoperite**: `AC14`, `AC16`, `Edge 4.1`, `Edge 4.2`
- **Descriere**:
  - Definește în `lib/sarcini.ts` toate tipurile și constantele publice din plan (`Prioritate`, `FiltruSarcina`, `Sarcina`, `InputSarcina`, `RezultatValidareTitlu`, `RezultatValidareInput`, `RezultatMutatieLista`, `RezultatDeserializare`, `RezultatCitireStorage`, `RezultatScriereStorage`, `MAX_TITLU_LENGTH`, `PRIORITATE_IMPLICITA`, `STORAGE_KEY`).
  - Implementează `getLocalTodayYmd`, `isValidCalendarDateYmd`, `isSarcinaDepasita` și `msPanaLaMiezulNoptiiLocal` folosind exclusiv componente locale (`getFullYear`, `getMonth`, `getDate`, `new Date(year, month - 1, day)`).
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts` și `npx tsc --noEmit`.
  - **Rezultat așteptat (Green)**: toate testele din `T001` trec și nu există erori TypeScript.

### [x] `T003` — [Red] Teste unitare pentru validarea titlului și a inputului de sarcină
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC1`, `AC2`, `AC3`, `AC10`, `Edge 4.4`, `Edge 4.5`
- **Descriere**:
  - Adaugă teste în `lib/sarcini.test.ts` pentru:
    - `valideazaTitlu`: respinge `""`, `"   "`, `"\t\n "` (`AC2`); acceptă `"a"` (1 caracter) și `"a".repeat(120)` (120 caractere, `AC3`, `4.5`); aplică `trim()` înainte de măsurare (`"  abc  "` -> `"abc"`); respinge `"a".repeat(121)`; păstrează intact HTML-ul potențial periculos (`"<script>alert(1)</script>"`, `"<img src=x onerror=alert(1)>"`) și verifică limita de 120 pe textul brut (`"<" + "a".repeat(118) + ">"` acceptat, `Edge 4.4`).
    - `valideazaInputSarcina`: aplică `prioritate` implicită `"medie"` când lipsește (`AC1`), normalizează `termen` (`""` / `undefined` / `null` -> `null`), respinge prioritate necunoscută și termen calendaristic invalid (`"2026-02-30"`).
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat așteptat (Red)**: noile teste eșuează (funcțiile lipsesc din `lib/sarcini.ts`).

### [x] `T004` — [Green] Implementare `valideazaTitlu` și `valideazaInputSarcina`
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC1`, `AC2`, `AC3`, `AC10`, `Edge 4.4`, `Edge 4.5`
- **Descriere**:
  - Implementează `valideazaTitlu(rawTitlu)` cu `trim()`, verificări de titlu nevid și lungime `<= MAX_TITLU_LENGTH` (120) pe text brut, cu mesaje clare de eroare în română.
  - Implementează `valideazaInputSarcina(input)` cu validare/normalizare pentru `titlu`, `prioritate` (implicit `PRIORITATE_IMPLICITA = "medie"`) și `termen` (normalizat la `null` sau validat cu `isValidCalendarDateYmd`).
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts` și `npx tsc --noEmit`.
  - **Rezultat așteptat (Green)**: toate testele de date, stare „depășită” și validare trec.

---

## Faza 2: Sortare, filtrare și tranziții CRUD (TDD)

### [x] `T005` — [Red] Teste unitare pentru sortare deterministă, filtrare și contoare
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC5`, `AC17`, `AC18`, `AC19`, `Edge 4.1`, `Edge 4.5`
- **Descriere**:
  - Adaugă teste în `lib/sarcini.test.ts` pentru:
    - `comparaSarcini` și `sorteazaSarcini`: nefinalizate înaintea finalizatelor; termen crescător (`YYYY-MM-DD`) cu `termen: null` la final în cadrul fiecărui grup de finalizare; termenul de azi între cele trecute și cele viitoare/fără termen (`4.1`); la același termen `mare > medie > mică`; departajare deterministă pe `createdAt` crescător, apoi `id` crescător (`4.5`); non-mutarea array-ului original.
    - `filtreazaSarcini`: `"toate"`, `"active"` (include nefinalizate cu termen trecut/azi/viitor/fără termen), `"finalizate"`, `"depasite"` (doar nefinalizate cu `termen < todayYmd`), păstrând ordinea `AC5` și întorcând `[]` fără erori pe listă goală sau fără potriviri (`AC19`).
    - `numaraSarciniPeFiltre`: contoare exacte pentru toate cele 4 filtre.
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat așteptat (Red)**: noile teste de sortare și filtrare eșuează.

### [x] `T006` — [Green] Implementare sortare, filtrare și contoare
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC5`, `AC17`, `AC18`, `AC19`, `Edge 4.1`, `Edge 4.5`
- **Descriere**:
  - Implementează `comparaSarcini`, `sorteazaSarcini`, `filtreazaSarcini` și `numaraSarciniPeFiltre` în `lib/sarcini.ts` conform regulilor din plan.
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts` și `npx tsc --noEmit`.
  - **Rezultat așteptat (Green)**: toate testele de sortare și filtrare trec.

### `T007` — [Red] Teste unitare pentru tranzițiile CRUD imutabile și resortare automată
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC2`, `AC3`, `AC4`, `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC11`, `AC13`, `Edge 4.5`
- **Descriere**:
  - Adaugă teste în `lib/sarcini.test.ts` pentru:
    - `adaugaSarcina`: creează cu `completed: false`, poziționează sortat (`AC4`, `AC6`), respinge titlu invalid fără a modifica lista inițială (`AC2`, `AC3`).
    - `comutaFinalizareSarcina`: comută `false -> true` mutând sarcina la finalizate (`AC7`), apoi `true -> false` readucând-o la poziția sortată și reactivând `isSarcinaDepasita` dacă termenul este în trecut (`AC8`).
    - `editeazaSarcina`: modifică titlu, prioritate, adaugă termen (`null -> YYYY-MM-DD`) și șterge termen (`YYYY-MM-DD -> null`), resortează lista și recalculează `isSarcinaDepasita` (`AC9`, `AC10`); respinge titlu invalid păstrând lista originală intactă (`AC10`, `AC11`).
    - `stergeSarcina`: elimină exclusiv sarcina țintă imutabil (`AC13`), plus scenariu de tranziție a unei sarcini aflate în filtru restrâns (`"active"` -> finalizată, `"depasite"` -> termen viitor dispare din filtru, `Edge 4.5`).
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat așteptat (Red)**: noile teste CRUD eșuează.

### `T008` — [Green] Implementare `adaugaSarcina`, `comutaFinalizareSarcina`, `editeazaSarcina`, `stergeSarcina`
- **Durată estimată**: 15 min
- **Fișiere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC4`, `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC13`, `Edge 4.5`
- **Descriere**:
  - Implementează toate cele 4 tranziții CRUD imutabile în `lib/sarcini.ts`, cu injectare opțională `deps?: { id?: string; now?: number }` la `adaugaSarcina` pentru testabilitate deterministă și resortare automată prin `sorteazaSarcini`.
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts` și `npx tsc --noEmit`.
  - **Rezultat așteptat (Green)**: toate testele pentru Faza 1 și Faza 2 trec.

---

## Faza 3: Parsare defensivă și persistență `localStorage` (TDD)

### `T009` — [Red] Teste unitare pentru deserializare defensivă și adaptoare `localStorage`
- **Durată estimată**: 10 min
- **Fișiere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC20`, `AC21`, `Edge 4.3`
- **Descriere**:
  - Adaugă teste în `lib/sarcini.test.ts` folosind un mock simplu pentru `Pick<Storage, "getItem" | "setItem">`:
    - `parseazaSarcina`: validează câmpurile (`id` string nevid, `titlu` valid `1..120`, `prioritate` validă, `termen` `null` sau dată validă, `completed` boolean strict); întoarce `null` pentru valori invalide (`completed: "true"`, `termen: "2026-02-30"`, `prioritate: "urgentă"`, `titlu: ""` sau `> 120`).
    - `deserializaSarcini`: tratează `null`, JSON corupt (`"{bad"`), rădăcină non-array (`{}`, `123`, `"x"`, `null` -> `eroareRadacina: true`, `sarcini: []`), array mixt cu elemente valide + invalide (`corupteIgnorate > 0`, păstrează doar cele valide și le sortează conform `AC5`, `AC21`).
    - `citesteSarciniDinStorage` & `salveazaSarciniInStorage`: verifică citirea/scrierea normală (`AC20`, `AC21`), precum și reziliența fără excepții când `storage === null` sau când `getItem`/`setItem` aruncă `SecurityError` / `QuotaExceededError` (`storageIndisponibil: true`, `ok: false`).
- **Cum se verifică**:
  - Rulează `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat așteptat (Red)**: noile teste de deserializare și storage eșuează.

### `T010` — [Green] Implementare parsare defensivă și adaptoare `localStorage`
- **Durată estimată**: 15 min
- **Fișiere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC20`, `AC21`, `Edge 4.3`
- **Descriere**:
  - Implementează `parseazaSarcina`, `deserializaSarcini`, `citesteSarciniDinStorage` și `salveazaSarciniInStorage` în `lib/sarcini.ts`, cu blocuri `try/catch` în jurul `JSON.parse`, `storage.getItem` și `storage.setItem`, fără a arunca excepții neprinse.
- **Cum se verifică**:
  - Rulează `npm test` și `npx tsc --noEmit`.
  - **Rezultat așteptat (Green)**: întreaga suită `lib/sarcini.test.ts` trece integral fără avertismente de tip.

---

## Faza 4: Componente UI, shell Server Component și stilizare

### `T011` — Implementare componentă rând sarcină (`TodoItem.tsx`)
- **Durată estimată**: 15 min
- **Fișiere atinse**: `app/components/TodoItem.tsx` *(nou)*
- **AC-uri / Cazuri limită acoperite**: `AC7`, `AC8`, `AC9`, `AC10`, `AC11`, `AC12`, `AC13`, `AC15`, `AC16`, `Edge 4.4`, `Edge 4.5`
- **Descriere**:
  - Implementează `TodoItem` cu cele 3 stări ale rândului:
    - **Vizualizare**: checkbox accesibil (`aria-label`), titlu randat exclusiv ca text simplu JSX (`{sarcina.titlu}`, fără `dangerouslySetInnerHTML`), etichetă prioritate, termen formatat, badge textual explicit „Depășită” (doar când `isDepasita === true`) și butoane „Editează” / „Șterge”.
    - **Editare inline** (`isEditing`): input titlu, selector prioritate (`mică`, `medie`, `mare`), input dată (`type="date"` + posibilitate golire termen), validare prin `valideazaInputSarcina` cu eroare inline `role="alert"` (`AC10`), butoane „Salvează” și „Anulează” (`AC11`).
    - **Confirmare ștergere inline** (`isDeleting`): mesaj clar în DOM cu butoane explicite „Confirmă ștergerea” și „Anulează” (`AC12`, `AC13`), fără `window.confirm` sau `window.alert`.
- **Cum se verifică**:
  - Rulează `npx tsc --noEmit`.
  - Verifică prin căutare în `app/components/TodoItem.tsx` că nu există `window.confirm`, `window.alert`, `dangerouslySetInnerHTML` sau `innerHTML`.

### `T012` — Implementare `TodoApp.tsx` (partea 1): hidratare sigură, timer `00:00` și formular de creare
- **Durată estimată**: 10 min
- **Fișiere atinse**: `app/components/TodoApp.tsx` *(nou)*
- **AC-uri / Cazuri limită acoperite**: `AC1`, `AC2`, `AC3`, `AC4`, `AC20`, `AC21`, `Edge 4.2`, `Edge 4.3`, `Edge 4.4`
- **Descriere**:
  - Creează `app/components/TodoApp.tsx` cu directiva `'use client'` în prima linie.
  - Initializează starea determinist pe server și la prima hidratare (`sarcini = []`, `todayYmd = null`, `hydrated = false`, `filtru = "toate"`), pentru a preveni orice *hydration mismatch* cu `cacheComponents: true`.
  - Într-un `useEffect` la montare: calculează `getLocalTodayYmd()`, citește sarcinile via `citesteSarciniDinStorage(window.localStorage)`, setează `hydrated = true` și înregistrează avertismentele non-blocante (`corupteIgnorate`, `eroareRadacina`, `storageIndisponibil`).
  - Într-un `useEffect` dedicat cu cleanup complet: programează `setTimeout` cu `msPanaLaMiezulNoptiiLocal()` și ascultă `visibilitychange` / `focus` pentru a actualiza `todayYmd` automat la trecerea orei `00:00:00` locale (`4.2`).
  - Implementează formularul de adăugare (`AC1`–`AC4`): câmp titlu, `<select>` prioritate preselectat pe `"medie"`, `<input type="date">` opțional, eroare `role="alert"` pentru titlu gol / doar spații / `> 120` caractere, apel `adaugaSarcina` + `salveazaSarciniInStorage` și resetare formular la starea inițială la succes.
- **Cum se verifică**:
  - Rulează `npx tsc --noEmit`.
  - Verifică în `app/components/TodoApp.tsx` că `localStorage`, `getLocalTodayYmd()`, `Date.now()` și `crypto.randomUUID()` nu sunt apelate în timpul randării inițiale (doar în `useEffect` sau handlere de evenimente).

### `T013` — Implementare `TodoApp.tsx` (partea 2): filtre, stare goală, banner storage și coordonare `TodoItem`
- **Durată estimată**: 10 min
- **Fișiere atinse**: `app/components/TodoApp.tsx` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC11`, `AC12`, `AC13`, `AC15`, `AC16`, `AC17`, `AC18`, `AC19`, `AC20`, `Edge 4.3`, `Edge 4.5`
- **Descriere**:
  - Adaugă bara de 4 filtre mutual exclusive (`Toate`, `Active`, `Finalizate`, `Depășite`) cu `aria-pressed`, stil activ clar și contoare din `numaraSarciniPeFiltre`.
  - Calculează `sarciniVizibile` prin `filtreazaSarcini` și afișează stări goale contextuale când `hydrated === true` și lista filtrată este goală (`AC19`).
  - Centralizează `editingId: string | null` și `deletingId: string | null` mutual exclusive (pornirea editării/ștergerii pe o sarcină o închide pe oricare alta deschisă și curăță ID-ul dacă sarcina este ștearsă sau modificată, `Edge 4.5`).
  - Conectează handlerele de toggle (`comutaFinalizareSarcina`), salvare editare (`editeazaSarcina`) și confirmare ștergere (`stergeSarcina`), persistând imediat fiecare mutație prin `salveazaSarciniInStorage` și afișând bannerul discret închizibil pentru erori/date corupte de `localStorage` (`Edge 4.3`).
- **Cum se verifică**:
  - Rulează `npx tsc --noEmit` și `npm run lint`.
  - **Rezultat așteptat**: zero erori TypeScript și ESLint pe `TodoApp.tsx` și `TodoItem.tsx`.

### `T014` — Actualizare shell Server Component (`app/page.tsx`) și metadata (`app/layout.tsx`)
- **Durată estimată**: 10 min
- **Fișiere atinse**: `app/page.tsx` *(modificat)*, `app/layout.tsx` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: Arhitectură `cacheComponents: true`, `AC17`, `AC21`
- **Descriere**:
  - Actualizează `app/layout.tsx`: setează `lang="ro"` pe `<html>` și `metadata` (`title`, `description`) relevante pentru aplicația To-Do.
  - Înlocuiește template-ul implicit din `app/page.tsx` cu un Server Component pur static (antet pagină + `<TodoApp />`), fără acces la `new Date()`, `Date.now()`, `crypto.randomUUID()` sau API-uri de browser, astfel încât prerenderarea PPR cu `cacheComponents: true` să reușească fără erori.
- **Cum se verifică**:
  - Rulează `npx tsc --noEmit` și `npm run lint`.
  - Confirmă că `app/page.tsx` nu conține apeluri dinamice care blochează prerenderarea.

### `T015` — Stilizare accesibilă și responsive (`app/globals.css`, `app/page.module.css`)
- **Durată estimată**: 15 min
- **Fișiere atinse**: `app/globals.css` *(modificat)*, `app/page.module.css` *(modificat)*
- **AC-uri / Cazuri limită acoperite**: `AC7`, `AC8`, `AC12`, `AC15`, `AC17`, `AC19`
- **Descriere**:
  - Actualizează `app/globals.css` cu variabile de temă curate, fonturi din layout, reset accesibil și stiluri de `:focus-visible`.
  - Actualizează `app/page.module.css` pentru:
    - layout centrat și responsive (desktop și mobil);
    - formular de adăugare și mesaje de eroare vizibile;
    - bara de filtre cu stare activă clară;
    - diferențiere vizuală non-cromatică pentru sarcinile **depășite** (bordură laterală groasă/accentuată + badge textual „Depășită” cu icon/prefix distinct, `AC15`);
    - stilizare specifică sarcinilor **finalizate** (text tăiat `line-through` + opacitate redusă, `AC7`, `AC8`);
    - stiluri pentru modul editare inline, confirmarea ștergerii inline, bannerul de avertizare storage și starea goală (`AC19`).
- **Cum se verifică**:
  - Rulează `npm run lint` și `npm run build` (verifică și absența erorilor CSS Modules / Tailwind / Next build).

---

## Faza 5: Verificare UI în browser și poarta finală automată

### `T016` — Verificare interactivă în browser a AC-urilor de UI/DOM și a cazurilor limită
- **Durată estimată**: 15 min
- **Fișiere atinse**: *(fără modificări de cod — verificare pe aplicația pornită)*
- **AC-uri / Cazuri limită acoperite**: `AC1`–`AC21`, `Edge 4.1`–`Edge 4.5` (componenta vizuală/DOM neacoperită de `vitest` în `environment: "node"`)
- **Descriere**:
  - Pornește serverul local (`npm run dev`) și parcurge checklist-ul manual în browser:
    1. **Hydration & UI inițial**: 0 erori/avertismente în consola browserului; filtrul `Toate` activ implicit (`AC17`); stare goală vizibilă (`AC19`).
    2. **Adăugare & validare (`AC1`–`AC4`, `4.4`, `4.5`)**: submit gol / doar spații -> mesaj eroare; 121 caractere -> blocat; 120 caractere și titlu cu `<script>alert(1)</script>` -> salvat și afișat literal ca text simplu; formularul se resetează la gol / `medie` / fără termen.
    3. **Sortare, depășite & termen azi (`AC5`, `AC6`, `AC14`–`AC16`, `4.1`)**: adaugă sarcini cu termen trecut, termen azi, termen viitor, fără termen și priorități diferite; verifică ordinea și că doar cea nefinalizată cu termen trecut are badge-ul „Depășită”.
    4. **Toggle, editare, ștergere inline (`AC7`–`AC13`, `4.5`)**: bifează/debifează o sarcină; editează titlu/prioritate/termen + testează „Anulează”; deschide ștergerea pe sarcina B în timp ce editarea e deschisă pe sarcina A (confirmă că editarea A se închide și nu apare `window.confirm`); testează „Anulează” și „Confirmă ștergerea”.
    5. **Filtre & persistență (`AC17`–`AC21`, `4.3`)**: verifică toate 4 filtrele; reîncarcă pagina (`F5`) și confirmă păstrarea sarcinilor; injectează în DevTools un JSON corupt / item invalid în `localStorage["todo.sarcini.v1"]`, reîncarcă și confirmă pornirea fără crash + bannerul discret.
- **Cum se verifică**:
  - Toate cele 5 scenarii trec în browser fără erori în Console și fără dialoguri native `confirm`/`alert`.

### `T017` — Validare finală automată (`npm test`, `npm run lint`, `npm run build`)
- **Durată estimată**: 5 min
- **Fișiere atinse**: *(verificare finală pe întreg proiectul)*
- **AC-uri / Cazuri limită acoperite**: Validare completă `lib/sarcini.test.ts` + reguli ESLint + build de producție Next.js (`cacheComponents: true`)
- **Descriere**:
  - Execută în ordine cele trei comenzi de validare ale proiectului după ultima modificare de cod:
    1. `npm test`
    2. `npm run lint`
    3. `npm run build`
- **Cum se verifică**:
  - Toate cele trei comenzi se încheie cu cod de ieșire `0`:
    - `npm test`: toate testele din `lib/sarcini.test.ts` trec (`passed`, 0 `failed`, 0 `skipped`).
    - `npm run lint`: 0 erori ESLint.
    - `npm run build`: build Next.js reușit, fără erori TypeScript sau avertismente/erori `cacheComponents` (`blocking-prerender-*`).
