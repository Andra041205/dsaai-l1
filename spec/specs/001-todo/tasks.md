# Task-uri de implementare: AplicaÈ›ie To-Do (`001-todo`)

Acest document Ã®mparte [plan.md](file:///C:/Users/Andra/DSAAI/dsaai-l1/spec/specs/001-todo/plan.md) Ã®n task-uri executabile de **5â€“15 minute**, Ã®n ordine **TDD (testele Ã®naintea implementÄƒrii)** pentru Ã®ntreg modulul de domeniu `lib/sarcini.ts`, urmate de componentele UI React/Next.js, stilizare, verificare UI È™i poarta finalÄƒ de validare (`npm test`, `npm run lint`, `npm run build`).

> **ConvenÈ›ie TDD**: Pentru `T001`â€“`T010`, fiecare pas **Red** adaugÄƒ testele Ã®n `lib/sarcini.test.ts` È™i verificÄƒ eÈ™ecul aÈ™teptat Ã®nainte de implementare; pasul **Green** imediat urmÄƒtor implementeazÄƒ funcÈ›iile corespunzÄƒtoare Ã®n `lib/sarcini.ts` pÃ¢nÄƒ cÃ¢nd testele trec.

---

## Rezumat rapid

| FazÄƒ | Task-uri | DuratÄƒ estimatÄƒ |
| --- | --- | --- |
| 1. Date locale, stare â€ždepÄƒÈ™itÄƒâ€ È™i validÄƒri (TDD) | `T001` â€“ `T004` | ~40 min |
| 2. Sortare, filtrare È™i tranziÈ›ii CRUD (TDD) | `T005` â€“ `T008` | ~45 min |
| 3. Parsare defensivÄƒ È™i persistenÈ›Äƒ `localStorage` (TDD) | `T009` â€“ `T010` | ~25 min |
| 4. Componente UI, shell Server Component È™i CSS | `T011` â€“ `T015` | ~60 min |
| 5. Verificare UI Ã®n browser È™i poarta finalÄƒ automatÄƒ | `T016` â€“ `T017` | ~20 min |

---

## Faza 1: Date locale, stare â€ždepÄƒÈ™itÄƒâ€ È™i validÄƒri (TDD)

### [x] `T001` â€” [Red] Teste unitare pentru date calendaristice locale È™i stare â€ždepÄƒÈ™itÄƒâ€
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.test.ts` *(nou)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC14`, `AC16`, `Edge 4.1`, `Edge 4.2`
- **Descriere**:
  - CreeazÄƒ fiÈ™ierul `lib/sarcini.test.ts` (rulÃ¢nd Ã®n `vitest`, `environment: "node"`).
  - AdaugÄƒ suita de teste pentru:
    - `getLocalTodayYmd`: formatare `YYYY-MM-DD` Ã®n fusul orar local la `23:59:59` È™i `00:00:00` (fÄƒrÄƒ decalaj UTC).
    - `isValidCalendarDateYmd`: acceptÄƒ date valide (`"2026-12-01"`, `"2024-02-29"`), respinge formate invalide (`"01-12-2026"`, `"2026/12/01"`, `""`) È™i date calendaristice inexistente (`"2026-02-30"`, `"2026-04-31"`).
    - `isSarcinaDepasita`: `true` doar pentru `completed: false` cu `termen < todayYmd`; `false` pentru `termen === todayYmd` (`4.1`), `termen > todayYmd`, `termen: null` È™i `completed: true` cu termen Ã®n trecut (`AC16`).
    - `msPanaLaMiezulNoptiiLocal`: returneazÄƒ un interval pozitiv pÃ¢nÄƒ la urmÄƒtorul `00:00:00.050` local.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npm test` (sau `npx vitest run lib/sarcini.test.ts`).
  - **Rezultat aÈ™teptat (Red)**: testele eÈ™ueazÄƒ deoarece `lib/sarcini.ts` nu existÄƒ Ã®ncÄƒ.

### [x] `T002` â€” [Green] Tipuri publice, constante È™i funcÈ›ii pentru date locale È™i stare â€ždepÄƒÈ™itÄƒâ€
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.ts` *(nou)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC14`, `AC16`, `Edge 4.1`, `Edge 4.2`
- **Descriere**:
  - DefineÈ™te Ã®n `lib/sarcini.ts` toate tipurile È™i constantele publice din plan (`Prioritate`, `FiltruSarcina`, `Sarcina`, `InputSarcina`, `RezultatValidareTitlu`, `RezultatValidareInput`, `RezultatMutatieLista`, `RezultatDeserializare`, `RezultatCitireStorage`, `RezultatScriereStorage`, `MAX_TITLU_LENGTH`, `PRIORITATE_IMPLICITA`, `STORAGE_KEY`).
  - ImplementeazÄƒ `getLocalTodayYmd`, `isValidCalendarDateYmd`, `isSarcinaDepasita` È™i `msPanaLaMiezulNoptiiLocal` folosind exclusiv componente locale (`getFullYear`, `getMonth`, `getDate`, `new Date(year, month - 1, day)`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts` È™i `npx tsc --noEmit`.
  - **Rezultat aÈ™teptat (Green)**: toate testele din `T001` trec È™i nu existÄƒ erori TypeScript.

### [x] `T003` â€” [Red] Teste unitare pentru validarea titlului È™i a inputului de sarcinÄƒ
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC1`, `AC2`, `AC3`, `AC10`, `Edge 4.4`, `Edge 4.5`
- **Descriere**:
  - AdaugÄƒ teste Ã®n `lib/sarcini.test.ts` pentru:
    - `valideazaTitlu`: respinge `""`, `"   "`, `"\t\n "` (`AC2`); acceptÄƒ `"a"` (1 caracter) È™i `"a".repeat(120)` (120 caractere, `AC3`, `4.5`); aplicÄƒ `trim()` Ã®nainte de mÄƒsurare (`"  abc  "` -> `"abc"`); respinge `"a".repeat(121)`; pÄƒstreazÄƒ intact HTML-ul potenÈ›ial periculos (`"<script>alert(1)</script>"`, `"<img src=x onerror=alert(1)>"`) È™i verificÄƒ limita de 120 pe textul brut (`"<" + "a".repeat(118) + ">"` acceptat, `Edge 4.4`).
    - `valideazaInputSarcina`: aplicÄƒ `prioritate` implicitÄƒ `"medie"` cÃ¢nd lipseÈ™te (`AC1`), normalizeazÄƒ `termen` (`""` / `undefined` / `null` -> `null`), respinge prioritate necunoscutÄƒ È™i termen calendaristic invalid (`"2026-02-30"`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat aÈ™teptat (Red)**: noile teste eÈ™ueazÄƒ (funcÈ›iile lipsesc din `lib/sarcini.ts`).

### [x] `T004` â€” [Green] Implementare `valideazaTitlu` È™i `valideazaInputSarcina`
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC1`, `AC2`, `AC3`, `AC10`, `Edge 4.4`, `Edge 4.5`
- **Descriere**:
  - ImplementeazÄƒ `valideazaTitlu(rawTitlu)` cu `trim()`, verificÄƒri de titlu nevid È™i lungime `<= MAX_TITLU_LENGTH` (120) pe text brut, cu mesaje clare de eroare Ã®n romÃ¢nÄƒ.
  - ImplementeazÄƒ `valideazaInputSarcina(input)` cu validare/normalizare pentru `titlu`, `prioritate` (implicit `PRIORITATE_IMPLICITA = "medie"`) È™i `termen` (normalizat la `null` sau validat cu `isValidCalendarDateYmd`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts` È™i `npx tsc --noEmit`.
  - **Rezultat aÈ™teptat (Green)**: toate testele de date, stare â€ždepÄƒÈ™itÄƒâ€ È™i validare trec.

---

## Faza 2: Sortare, filtrare È™i tranziÈ›ii CRUD (TDD)

### [x] `T005` â€” [Red] Teste unitare pentru sortare deterministÄƒ, filtrare È™i contoare
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC5`, `AC17`, `AC18`, `AC19`, `Edge 4.1`, `Edge 4.5`
- **Descriere**:
  - AdaugÄƒ teste Ã®n `lib/sarcini.test.ts` pentru:
    - `comparaSarcini` È™i `sorteazaSarcini`: nefinalizate Ã®naintea finalizatelor; termen crescÄƒtor (`YYYY-MM-DD`) cu `termen: null` la final Ã®n cadrul fiecÄƒrui grup de finalizare; termenul de azi Ã®ntre cele trecute È™i cele viitoare/fÄƒrÄƒ termen (`4.1`); la acelaÈ™i termen `mare > medie > micÄƒ`; departajare deterministÄƒ pe `createdAt` crescÄƒtor, apoi `id` crescÄƒtor (`4.5`); non-mutarea array-ului original.
    - `filtreazaSarcini`: `"toate"`, `"active"` (include nefinalizate cu termen trecut/azi/viitor/fÄƒrÄƒ termen), `"finalizate"`, `"depasite"` (doar nefinalizate cu `termen < todayYmd`), pÄƒstrÃ¢nd ordinea `AC5` È™i Ã®ntorcÃ¢nd `[]` fÄƒrÄƒ erori pe listÄƒ goalÄƒ sau fÄƒrÄƒ potriviri (`AC19`).
    - `numaraSarciniPeFiltre`: contoare exacte pentru toate cele 4 filtre.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat aÈ™teptat (Red)**: noile teste de sortare È™i filtrare eÈ™ueazÄƒ.

### [x] `T006` â€” [Green] Implementare sortare, filtrare È™i contoare
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC5`, `AC17`, `AC18`, `AC19`, `Edge 4.1`, `Edge 4.5`
- **Descriere**:
  - ImplementeazÄƒ `comparaSarcini`, `sorteazaSarcini`, `filtreazaSarcini` È™i `numaraSarciniPeFiltre` Ã®n `lib/sarcini.ts` conform regulilor din plan.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts` È™i `npx tsc --noEmit`.
  - **Rezultat aÈ™teptat (Green)**: toate testele de sortare È™i filtrare trec.

### `T007` â€” [Red] Teste unitare pentru tranziÈ›iile CRUD imutabile È™i resortare automatÄƒ
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC2`, `AC3`, `AC4`, `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC11`, `AC13`, `Edge 4.5`
- **Descriere**:
  - AdaugÄƒ teste Ã®n `lib/sarcini.test.ts` pentru:
    - `adaugaSarcina`: creeazÄƒ cu `completed: false`, poziÈ›ioneazÄƒ sortat (`AC4`, `AC6`), respinge titlu invalid fÄƒrÄƒ a modifica lista iniÈ›ialÄƒ (`AC2`, `AC3`).
    - `comutaFinalizareSarcina`: comutÄƒ `false -> true` mutÃ¢nd sarcina la finalizate (`AC7`), apoi `true -> false` readucÃ¢nd-o la poziÈ›ia sortatÄƒ È™i reactivÃ¢nd `isSarcinaDepasita` dacÄƒ termenul este Ã®n trecut (`AC8`).
    - `editeazaSarcina`: modificÄƒ titlu, prioritate, adaugÄƒ termen (`null -> YYYY-MM-DD`) È™i È™terge termen (`YYYY-MM-DD -> null`), resorteazÄƒ lista È™i recalculeazÄƒ `isSarcinaDepasita` (`AC9`, `AC10`); respinge titlu invalid pÄƒstrÃ¢nd lista originalÄƒ intactÄƒ (`AC10`, `AC11`).
    - `stergeSarcina`: eliminÄƒ exclusiv sarcina È›intÄƒ imutabil (`AC13`), plus scenariu de tranziÈ›ie a unei sarcini aflate Ã®n filtru restrÃ¢ns (`"active"` -> finalizatÄƒ, `"depasite"` -> termen viitor dispare din filtru, `Edge 4.5`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat aÈ™teptat (Red)**: noile teste CRUD eÈ™ueazÄƒ.

### `T008` â€” [Green] Implementare `adaugaSarcina`, `comutaFinalizareSarcina`, `editeazaSarcina`, `stergeSarcina`
- **DuratÄƒ estimatÄƒ**: 15 min
- **FiÈ™iere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC4`, `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC13`, `Edge 4.5`
- **Descriere**:
  - ImplementeazÄƒ toate cele 4 tranziÈ›ii CRUD imutabile Ã®n `lib/sarcini.ts`, cu injectare opÈ›ionalÄƒ `deps?: { id?: string; now?: number }` la `adaugaSarcina` pentru testabilitate deterministÄƒ È™i resortare automatÄƒ prin `sorteazaSarcini`.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts` È™i `npx tsc --noEmit`.
  - **Rezultat aÈ™teptat (Green)**: toate testele pentru Faza 1 È™i Faza 2 trec.

---

## Faza 3: Parsare defensivÄƒ È™i persistenÈ›Äƒ `localStorage` (TDD)

### `T009` â€” [Red] Teste unitare pentru deserializare defensivÄƒ È™i adaptoare `localStorage`
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `lib/sarcini.test.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC20`, `AC21`, `Edge 4.3`
- **Descriere**:
  - AdaugÄƒ teste Ã®n `lib/sarcini.test.ts` folosind un mock simplu pentru `Pick<Storage, "getItem" | "setItem">`:
    - `parseazaSarcina`: valideazÄƒ cÃ¢mpurile (`id` string nevid, `titlu` valid `1..120`, `prioritate` validÄƒ, `termen` `null` sau datÄƒ validÄƒ, `completed` boolean strict); Ã®ntoarce `null` pentru valori invalide (`completed: "true"`, `termen: "2026-02-30"`, `prioritate: "urgentÄƒ"`, `titlu: ""` sau `> 120`).
    - `deserializaSarcini`: trateazÄƒ `null`, JSON corupt (`"{bad"`), rÄƒdÄƒcinÄƒ non-array (`{}`, `123`, `"x"`, `null` -> `eroareRadacina: true`, `sarcini: []`), array mixt cu elemente valide + invalide (`corupteIgnorate > 0`, pÄƒstreazÄƒ doar cele valide È™i le sorteazÄƒ conform `AC5`, `AC21`).
    - `citesteSarciniDinStorage` & `salveazaSarciniInStorage`: verificÄƒ citirea/scrierea normalÄƒ (`AC20`, `AC21`), precum È™i rezilienÈ›a fÄƒrÄƒ excepÈ›ii cÃ¢nd `storage === null` sau cÃ¢nd `getItem`/`setItem` aruncÄƒ `SecurityError` / `QuotaExceededError` (`storageIndisponibil: true`, `ok: false`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx vitest run lib/sarcini.test.ts`.
  - **Rezultat aÈ™teptat (Red)**: noile teste de deserializare È™i storage eÈ™ueazÄƒ.

### `T010` â€” [Green] Implementare parsare defensivÄƒ È™i adaptoare `localStorage`
- **DuratÄƒ estimatÄƒ**: 15 min
- **FiÈ™iere atinse**: `lib/sarcini.ts` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC20`, `AC21`, `Edge 4.3`
- **Descriere**:
  - ImplementeazÄƒ `parseazaSarcina`, `deserializaSarcini`, `citesteSarciniDinStorage` È™i `salveazaSarciniInStorage` Ã®n `lib/sarcini.ts`, cu blocuri `try/catch` Ã®n jurul `JSON.parse`, `storage.getItem` È™i `storage.setItem`, fÄƒrÄƒ a arunca excepÈ›ii neprinse.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npm test` È™i `npx tsc --noEmit`.
  - **Rezultat aÈ™teptat (Green)**: Ã®ntreaga suitÄƒ `lib/sarcini.test.ts` trece integral fÄƒrÄƒ avertismente de tip.

---

## Faza 4: Componente UI, shell Server Component È™i stilizare

### `T011` â€” Implementare componentÄƒ rÃ¢nd sarcinÄƒ (`TodoItem.tsx`)
- **DuratÄƒ estimatÄƒ**: 15 min
- **FiÈ™iere atinse**: `app/components/TodoItem.tsx` *(nou)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC7`, `AC8`, `AC9`, `AC10`, `AC11`, `AC12`, `AC13`, `AC15`, `AC16`, `Edge 4.4`, `Edge 4.5`
- **Descriere**:
  - ImplementeazÄƒ `TodoItem` cu cele 3 stÄƒri ale rÃ¢ndului:
    - **Vizualizare**: checkbox accesibil (`aria-label`), titlu randat exclusiv ca text simplu JSX (`{sarcina.titlu}`, fÄƒrÄƒ `dangerouslySetInnerHTML`), etichetÄƒ prioritate, termen formatat, badge textual explicit â€žDepÄƒÈ™itÄƒâ€ (doar cÃ¢nd `isDepasita === true`) È™i butoane â€žEditeazÄƒâ€ / â€žÈ˜tergeâ€.
    - **Editare inline** (`isEditing`): input titlu, selector prioritate (`micÄƒ`, `medie`, `mare`), input datÄƒ (`type="date"` + posibilitate golire termen), validare prin `valideazaInputSarcina` cu eroare inline `role="alert"` (`AC10`), butoane â€žSalveazÄƒâ€ È™i â€žAnuleazÄƒâ€ (`AC11`).
    - **Confirmare È™tergere inline** (`isDeleting`): mesaj clar Ã®n DOM cu butoane explicite â€žConfirmÄƒ È™tergereaâ€ È™i â€žAnuleazÄƒâ€ (`AC12`, `AC13`), fÄƒrÄƒ `window.confirm` sau `window.alert`.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx tsc --noEmit`.
  - VerificÄƒ prin cÄƒutare Ã®n `app/components/TodoItem.tsx` cÄƒ nu existÄƒ `window.confirm`, `window.alert`, `dangerouslySetInnerHTML` sau `innerHTML`.

### `T012` â€” Implementare `TodoApp.tsx` (partea 1): hidratare sigurÄƒ, timer `00:00` È™i formular de creare
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `app/components/TodoApp.tsx` *(nou)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC1`, `AC2`, `AC3`, `AC4`, `AC20`, `AC21`, `Edge 4.2`, `Edge 4.3`, `Edge 4.4`
- **Descriere**:
  - CreeazÄƒ `app/components/TodoApp.tsx` cu directiva `'use client'` Ã®n prima linie.
  - InitializeazÄƒ starea determinist pe server È™i la prima hidratare (`sarcini = []`, `todayYmd = null`, `hydrated = false`, `filtru = "toate"`), pentru a preveni orice *hydration mismatch* cu `cacheComponents: true`.
  - ÃŽntr-un `useEffect` la montare: calculeazÄƒ `getLocalTodayYmd()`, citeÈ™te sarcinile via `citesteSarciniDinStorage(window.localStorage)`, seteazÄƒ `hydrated = true` È™i Ã®nregistreazÄƒ avertismentele non-blocante (`corupteIgnorate`, `eroareRadacina`, `storageIndisponibil`).
  - ÃŽntr-un `useEffect` dedicat cu cleanup complet: programeazÄƒ `setTimeout` cu `msPanaLaMiezulNoptiiLocal()` È™i ascultÄƒ `visibilitychange` / `focus` pentru a actualiza `todayYmd` automat la trecerea orei `00:00:00` locale (`4.2`).
  - ImplementeazÄƒ formularul de adÄƒugare (`AC1`â€“`AC4`): cÃ¢mp titlu, `<select>` prioritate preselectat pe `"medie"`, `<input type="date">` opÈ›ional, eroare `role="alert"` pentru titlu gol / doar spaÈ›ii / `> 120` caractere, apel `adaugaSarcina` + `salveazaSarciniInStorage` È™i resetare formular la starea iniÈ›ialÄƒ la succes.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx tsc --noEmit`.
  - VerificÄƒ Ã®n `app/components/TodoApp.tsx` cÄƒ `localStorage`, `getLocalTodayYmd()`, `Date.now()` È™i `crypto.randomUUID()` nu sunt apelate Ã®n timpul randÄƒrii iniÈ›iale (doar Ã®n `useEffect` sau handlere de evenimente).

### `T013` â€” Implementare `TodoApp.tsx` (partea 2): filtre, stare goalÄƒ, banner storage È™i coordonare `TodoItem`
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `app/components/TodoApp.tsx` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC6`, `AC7`, `AC8`, `AC9`, `AC10`, `AC11`, `AC12`, `AC13`, `AC15`, `AC16`, `AC17`, `AC18`, `AC19`, `AC20`, `Edge 4.3`, `Edge 4.5`
- **Descriere**:
  - AdaugÄƒ bara de 4 filtre mutual exclusive (`Toate`, `Active`, `Finalizate`, `DepÄƒÈ™ite`) cu `aria-pressed`, stil activ clar È™i contoare din `numaraSarciniPeFiltre`.
  - CalculeazÄƒ `sarciniVizibile` prin `filtreazaSarcini` È™i afiÈ™eazÄƒ stÄƒri goale contextuale cÃ¢nd `hydrated === true` È™i lista filtratÄƒ este goalÄƒ (`AC19`).
  - CentralizeazÄƒ `editingId: string | null` È™i `deletingId: string | null` mutual exclusive (pornirea editÄƒrii/È™tergerii pe o sarcinÄƒ o Ã®nchide pe oricare alta deschisÄƒ È™i curÄƒÈ›Äƒ ID-ul dacÄƒ sarcina este È™tearsÄƒ sau modificatÄƒ, `Edge 4.5`).
  - ConecteazÄƒ handlerele de toggle (`comutaFinalizareSarcina`), salvare editare (`editeazaSarcina`) È™i confirmare È™tergere (`stergeSarcina`), persistÃ¢nd imediat fiecare mutaÈ›ie prin `salveazaSarciniInStorage` È™i afiÈ™Ã¢nd bannerul discret Ã®nchizibil pentru erori/date corupte de `localStorage` (`Edge 4.3`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx tsc --noEmit` È™i `npm run lint`.
  - **Rezultat aÈ™teptat**: zero erori TypeScript È™i ESLint pe `TodoApp.tsx` È™i `TodoItem.tsx`.

### `T014` â€” Actualizare shell Server Component (`app/page.tsx`) È™i metadata (`app/layout.tsx`)
- **DuratÄƒ estimatÄƒ**: 10 min
- **FiÈ™iere atinse**: `app/page.tsx` *(modificat)*, `app/layout.tsx` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: ArhitecturÄƒ `cacheComponents: true`, `AC17`, `AC21`
- **Descriere**:
  - ActualizeazÄƒ `app/layout.tsx`: seteazÄƒ `lang="ro"` pe `<html>` È™i `metadata` (`title`, `description`) relevante pentru aplicaÈ›ia To-Do.
  - ÃŽnlocuieÈ™te template-ul implicit din `app/page.tsx` cu un Server Component pur static (antet paginÄƒ + `<TodoApp />`), fÄƒrÄƒ acces la `new Date()`, `Date.now()`, `crypto.randomUUID()` sau API-uri de browser, astfel Ã®ncÃ¢t prerenderarea PPR cu `cacheComponents: true` sÄƒ reuÈ™eascÄƒ fÄƒrÄƒ erori.
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npx tsc --noEmit` È™i `npm run lint`.
  - ConfirmÄƒ cÄƒ `app/page.tsx` nu conÈ›ine apeluri dinamice care blocheazÄƒ prerenderarea.

### `T015` â€” Stilizare accesibilÄƒ È™i responsive (`app/globals.css`, `app/page.module.css`)
- **DuratÄƒ estimatÄƒ**: 15 min
- **FiÈ™iere atinse**: `app/globals.css` *(modificat)*, `app/page.module.css` *(modificat)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC7`, `AC8`, `AC12`, `AC15`, `AC17`, `AC19`
- **Descriere**:
  - ActualizeazÄƒ `app/globals.css` cu variabile de temÄƒ curate, fonturi din layout, reset accesibil È™i stiluri de `:focus-visible`.
  - ActualizeazÄƒ `app/page.module.css` pentru:
    - layout centrat È™i responsive (desktop È™i mobil);
    - formular de adÄƒugare È™i mesaje de eroare vizibile;
    - bara de filtre cu stare activÄƒ clarÄƒ;
    - diferenÈ›iere vizualÄƒ non-cromaticÄƒ pentru sarcinile **depÄƒÈ™ite** (bordurÄƒ lateralÄƒ groasÄƒ/accentuatÄƒ + badge textual â€žDepÄƒÈ™itÄƒâ€ cu icon/prefix distinct, `AC15`);
    - stilizare specificÄƒ sarcinilor **finalizate** (text tÄƒiat `line-through` + opacitate redusÄƒ, `AC7`, `AC8`);
    - stiluri pentru modul editare inline, confirmarea È™tergerii inline, bannerul de avertizare storage È™i starea goalÄƒ (`AC19`).
- **Cum se verificÄƒ**:
  - RuleazÄƒ `npm run lint` È™i `npm run build` (verificÄƒ È™i absenÈ›a erorilor CSS Modules / Tailwind / Next build).

---

## Faza 5: Verificare UI Ã®n browser È™i poarta finalÄƒ automatÄƒ

### `T016` â€” Verificare interactivÄƒ Ã®n browser a AC-urilor de UI/DOM È™i a cazurilor limitÄƒ
- **DuratÄƒ estimatÄƒ**: 15 min
- **FiÈ™iere atinse**: *(fÄƒrÄƒ modificÄƒri de cod â€” verificare pe aplicaÈ›ia pornitÄƒ)*
- **AC-uri / Cazuri limitÄƒ acoperite**: `AC1`â€“`AC21`, `Edge 4.1`â€“`Edge 4.5` (componenta vizualÄƒ/DOM neacoperitÄƒ de `vitest` Ã®n `environment: "node"`)
- **Descriere**:
  - PorneÈ™te serverul local (`npm run dev`) È™i parcurge checklist-ul manual Ã®n browser:
    1. **Hydration & UI iniÈ›ial**: 0 erori/avertismente Ã®n consola browserului; filtrul `Toate` activ implicit (`AC17`); stare goalÄƒ vizibilÄƒ (`AC19`).
    2. **AdÄƒugare & validare (`AC1`â€“`AC4`, `4.4`, `4.5`)**: submit gol / doar spaÈ›ii -> mesaj eroare; 121 caractere -> blocat; 120 caractere È™i titlu cu `<script>alert(1)</script>` -> salvat È™i afiÈ™at literal ca text simplu; formularul se reseteazÄƒ la gol / `medie` / fÄƒrÄƒ termen.
    3. **Sortare, depÄƒÈ™ite & termen azi (`AC5`, `AC6`, `AC14`â€“`AC16`, `4.1`)**: adaugÄƒ sarcini cu termen trecut, termen azi, termen viitor, fÄƒrÄƒ termen È™i prioritÄƒÈ›i diferite; verificÄƒ ordinea È™i cÄƒ doar cea nefinalizatÄƒ cu termen trecut are badge-ul â€žDepÄƒÈ™itÄƒâ€.
    4. **Toggle, editare, È™tergere inline (`AC7`â€“`AC13`, `4.5`)**: bifeazÄƒ/debifeazÄƒ o sarcinÄƒ; editeazÄƒ titlu/prioritate/termen + testeazÄƒ â€žAnuleazÄƒâ€; deschide È™tergerea pe sarcina B Ã®n timp ce editarea e deschisÄƒ pe sarcina A (confirmÄƒ cÄƒ editarea A se Ã®nchide È™i nu apare `window.confirm`); testeazÄƒ â€žAnuleazÄƒâ€ È™i â€žConfirmÄƒ È™tergereaâ€.
    5. **Filtre & persistenÈ›Äƒ (`AC17`â€“`AC21`, `4.3`)**: verificÄƒ toate 4 filtrele; reÃ®ncarcÄƒ pagina (`F5`) È™i confirmÄƒ pÄƒstrarea sarcinilor; injecteazÄƒ Ã®n DevTools un JSON corupt / item invalid Ã®n `localStorage["todo.sarcini.v1"]`, reÃ®ncarcÄƒ È™i confirmÄƒ pornirea fÄƒrÄƒ crash + bannerul discret.
- **Cum se verificÄƒ**:
  - Toate cele 5 scenarii trec Ã®n browser fÄƒrÄƒ erori Ã®n Console È™i fÄƒrÄƒ dialoguri native `confirm`/`alert`.

### `T017` â€” Validare finalÄƒ automatÄƒ (`npm test`, `npm run lint`, `npm run build`)
- **DuratÄƒ estimatÄƒ**: 5 min
- **FiÈ™iere atinse**: *(verificare finalÄƒ pe Ã®ntreg proiectul)*
- **AC-uri / Cazuri limitÄƒ acoperite**: Validare completÄƒ `lib/sarcini.test.ts` + reguli ESLint + build de producÈ›ie Next.js (`cacheComponents: true`)
- **Descriere**:
  - ExecutÄƒ Ã®n ordine cele trei comenzi de validare ale proiectului dupÄƒ ultima modificare de cod:
    1. `npm test`
    2. `npm run lint`
    3. `npm run build`
- **Cum se verificÄƒ**:
  - Toate cele trei comenzi se Ã®ncheie cu cod de ieÈ™ire `0`:
    - `npm test`: toate testele din `lib/sarcini.test.ts` trec (`passed`, 0 `failed`, 0 `skipped`).
    - `npm run lint`: 0 erori ESLint.
    - `npm run build`: build Next.js reuÈ™it, fÄƒrÄƒ erori TypeScript sau avertismente/erori `cacheComponents` (`blocking-prerender-*`).









