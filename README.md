# L1 – Vibe coding vs. spec-driven · Andra

Agent folosit: Antigravity CLI (`agy`) + editare asistată direct · Model: modelul configurat în sesiunea `agy` · Perioada: decembrie 2026

## Varianta A – vibe (folderul `vibe/`)
- Promptul inițial:
  > Fă-mi o aplicație To-do în acest proiect Next.js, cu priorități (mică, medie, mare) și termene. Sarcinile se pot adăuga, edita, marca drept finalizate și șterge, cu confirmare. Sortează-le după termen și prioritate, evidențiază sarcinile depășite și adaugă un filtru: toate, active, finalizate, depășite. Datele trebuie să rămână după reîncărcarea paginii.
- Prompturi suplimentare: 0
- Timp total: ~20 minute

## Varianta B – spec-driven (folderul `spec/`)
- AGENTS.md, specs/001-todo/spec.md, plan.md, tasks.md
- Timp total: ~180 minute (3 ore)
- Commit-uri: 23

## Comparația
| | Varianta A | Varianta B |
| --- | --- | --- |
| Timp total (minute) | ~20 | ~180 |
| Prompturi trimise | 1 | Flux spec-driven pe task-uri (`T001`–`T017`) |
| Verificări trecute (din 12) | ? (neverificat complet) | 12/12 (`✓`) |
| Teste automate (număr, trec?) | Nu | 44 teste Vitest (`✓`) |
| Fișiere / linii de cod | 25 fișiere / 8170 linii | 26 fișiere / 9890 linii |
| Logica separată de interfață? | Nu | Da (`lib/sarcini.ts` + `lib/sarcini.test.ts`) |
| Cât de ușor ai citit codul (1–5) | ? | 4 |

| Verificare | A | B |
| --- | --- | --- |
| V1 | ? | ✓ |
| V2 | ? | ✓ |
| V3 | ? | ✓ |
| V4 | ? | ✓ |
| V5 | ? | ✓ |
| V6 | ? | ✓ |
| V7 | ? | ✓ |
| V8 | ? | ✓ |
| V9 | ? | ✓ |
| V10 | ? | ✓ |
| V11 | ? | ✓ |
| V12 | ? | ✓ |

## Jurnal
- Ce a făcut agentul bine: A generat rapid structura inițială a proiectului Next.js, funcțiile pure pentru validare, sortare, filtrare și serializare în `lib/sarcini.ts`, testele Vitest din `lib/sarcini.test.ts` și componentele `TodoItem.tsx` și `TodoApp.tsx`.
- Ce a greșit și cum ai observat: În `agy` a apărut repetat limita de cotă („Individual quota reached”), oprind rularea automată a task-urilor. La integrarea pas cu pas am observat lipsa unor importuri în `lib/sarcini.test.ts`, nepotrivirea câmpului `storageIndisponibil` pe tipul `RezultatScriereStorage`, avertismentele ESLint `react-hooks/set-state-in-effect` la actualizarea stării și o eroare de parsare la `package.json` în timpul build-ului.
- Ce ai corectat tu (în spec, în plan sau în cod): Am continuat implementarea direct și incremental în VS Code pe baza specificației și a task-urilor, am completat importurile și helper-ul din teste, am ajustat tipul întors de `salveazaSarciniInStorage`, am scos apelurile sincrone `setState` din `useEffect` unde era cazul și am rescris `package.json` în UTF-8 fără BOM.
- Ce ai face altfel data viitoare: Aș verifica de la început codificarea fișierelor la editare, aș rula mai des `npx tsc --noEmit` și `npm run lint` după fiecare componentă și aș testa complet și varianta `vibe/` prin toate cele 12 verificări `V1–V12` înainte de a trece la comparație.

## Concluzii (5–10 rânduri)
Varianta A (vibe coding) este mult mai rapidă ca timp inițial (~20 de minute dintr-un singur prompt), însă lasă cazurile limită, separarea logicii de interfață și verificările automate pe seama norocului. Varianta B (spec-driven) a cerut semnificativ mai mult timp (~3 ore) și atenție la detalii, dar a produs o logică pură testată în Vitest, o separare clară între `lib/` și componentele React, precum și commit-uri mici și verificabile. Atunci când cota agentului se blochează sau apar erori subtile de tipuri, lint ori build, structura pe task-uri și teste permite continuarea controlată a muncii. Per total, abordarea spec-driven oferă mai multă încredere că aplicația se comportă corect pe cazurile limită și trece de verificările automate.