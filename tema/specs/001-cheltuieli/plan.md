# Plan tehnic — Împărțirea cheltuielilor între colegi

## Abordare
Separăm complet logica de calcul și validare în `lib/cheltuieli.ts` (funcții pure, operând în bani întregi) și testăm exhaustiv în `lib/cheltuieli.test.ts`. Interfața din `app/components/CheltuieliApp.tsx` și `app/page.tsx` randează controalele și citește/scrie în `localStorage` doar după montare (`useEffect`).

## Fișiere
- `lib/cheltuieli.ts` — tipuri, validare, conversie bani (`parseazaSumaInBani`, `formateazaBaniInLei`), calcul solduri (`calculeazaSolduri`), algoritm transferuri (`calculeazaTransferuri`), parsare sigură `localStorage`.
- `lib/cheltuieli.test.ts` — teste unitare Vitest pentru AC1–AC9 și cazurile limită.
- `app/components/CheltuieliApp.tsx` — componentă client cu hidratare sigură în `useEffect`, adăugare participanți/cheltuieli, solduri și transferuri.
- `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `app/page.module.css` — shell și stilizare.