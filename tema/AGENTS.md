<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes â€” APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` â€” verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Împărțirea cheltuielilor între colegi (tema)

## Comenzi
- `npm run dev` – aplicația pe http://localhost:3000
- `npm test` – rulează testele Vitest
- `npm run lint` și `npm run build` – verificările obligatorii înainte de finalizare

## Reguli
- Logica (validare, conversie și calcul în bani întregi, solduri, decontare minimă, citire/salvare sigură) stă în `lib/cheltuieli.ts`, ca funcții pure, testate în `lib/cheltuieli.test.ts`.
- Sumele bănești se calculează intern în bani întregi (`number` întreg de bani, ex. `1250` pentru `12,50 lei`).
- Datele se citesc și se salvează în `localStorage` doar în browser, după montare (`useEffect`).
- Nu folosi `dangerouslySetInnerHTML` și nu adăuga dependențe fără să întrebi.
- Textele din interfață sunt în română, cu diacritice.
- Commit-uri mici după fiecare pas verificat.