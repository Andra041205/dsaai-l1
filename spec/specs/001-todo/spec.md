# Specificație funcțională: Aplicație To-Do (`001-todo`)

## 1. Scop

Scopul acestei funcționalități este realizarea unei aplicații web de tip **To-Do** care permite unui utilizator să adauge, să organizeze, să actualizeze, să filtreze și să șteargă sarcini personale direct în browser, cu persistență locală între sesiuni prin `localStorage`.

Aplicația pune accent pe:
- introducerea rapidă a sarcinilor cu validări clare (titlu obligatoriu de maximum 120 de caractere, prioritate cu valoare implicită `medie`, termen opțional);
- prioritizarea automată a listei prin sortare deterministă (nefinalizate primele, ordonate după termen și prioritate);
- semnalarea clară a sarcinilor depășite (nefinalizate cu termen anterior zilei curente);
- protejarea împotriva ștergerii accidentale prin confirmare în pagină și funcționare sigură la date invalide sau input cu HTML.

---

## 2. Povești de utilizator (`US`)

- **US1 — Adăugare sarcină**: Ca utilizator, vreau să adaug o sarcină cu un titlu (obligatoriu, maximum 120 de caractere), o prioritate (`mică`, `medie` sau `mare`, implicit `medie`) și un termen opțional, astfel încât să îmi notez rapid ce am de făcut.
- **US2 — Listă sortată automat**: Ca utilizator, vreau să văd sarcinile ordonate automat — întâi cele nefinalizate, apoi după termen (cele fără termen la final), iar la același termen cele cu prioritate mare primele — astfel încât să știu imediat ce este mai urgent.
- **US3 — Marcare finalizată și anulare marcare**: Ca utilizator, vreau să marchez o sarcină ca finalizată și să pot anula marcarea (revenire la activă), astfel încât să urmăresc progresul și să pot corecta o bifare accidentală.
- **US4 — Editare sarcină**: Ca utilizator, vreau să editez titlul, prioritatea și termenul unei sarcini existente, astfel încât să actualizez detaliile atunci când planurile se schimbă.
- **US5 — Ștergere cu confirmare în pagină**: Ca utilizator, vreau să pot șterge o sarcină doar după o confirmare afișată în pagină, astfel încât să nu pierd date din greșeală printr-un singur clic.
- **US6 — Evidențiere sarcini depășite**: Ca utilizator, vreau ca sarcinile nefinalizate cu termen înainte de ziua curentă să fie evidențiate vizual, astfel încât să observ imediat întârzierile.
- **US7 — Filtrare listă**: Ca utilizator, vreau să filtrez lista după `Toate`, `Active`, `Finalizate` și `Depășite`, astfel încât să mă concentrez doar pe categoria de sarcini care mă interesează.
- **US8 — Persistență locală**: Ca utilizator, vreau ca sarcinile și modificările mele să rămână salvate după reîncărcarea paginii folosind `localStorage`, astfel încât să nu îmi pierd lista la refresh sau la redeschiderea browserului.

---

## 3. Criterii de acceptare verificabile (`AC`)

### Adăugare și validare (`US1`)
- **AC1**: Formularul de creare conține un câmp pentru titlu (obligatoriu), un selector de prioritate cu opțiunile `mică`, `medie`, `mare` (preselectat pe `medie`) și un câmp opțional pentru termen (dată calendaristică `YYYY-MM-DD`).
- **AC2**: Dacă titlul este gol sau conține exclusiv spații albe, trimiterea formularului este blocată, se afișează un mesaj de eroare clar în pagină și nu se creează nicio sarcină.
- **AC3**: Dacă titlul depășește 120 de caractere, crearea este împiedicată (fie prin limitare a inputului/validare la trimitere cu mesaj de eroare explicit), iar un titlu de exact 120 de caractere este acceptat și salvat integral.
- **AC4**: După adăugarea unei sarcini valide, aceasta apare imediat în listă (în poziția determinată de regulile de sortare), cu status inițial nefinalizat (`completed = false`), iar formularul de adăugare revine la starea inițială (titlu gol, prioritate `medie`, termen gol).

### Sortare (`US2`)
- **AC5**: Lista afișată respectă întotdeauna următoarea ordine de prioritate a criteriilor:
  1. **Status finalizare**: toate sarcinile nefinalizate înaintea tuturor sarcinilor finalizate.
  2. **Termen**: crescător după data calendaristică (`YYYY-MM-DD`); sarcinile fără termen sunt plasate după toate sarcinile cu termen (în cadrul aceluiași grup de finalizare).
  3. **Prioritate**: descrescător (`mare` înaintea lui `medie`, `medie` înaintea lui `mică`).
- **AC6**: La adăugarea, editarea termenului/priorității sau schimbarea stării de finalizare a unei sarcini, lista se reordonează automat conform **AC5**.

### Finalizare și anulare (`US3`)
- **AC7**: Fiecare sarcină are un control accesibil pentru comutarea stării finalizat/nefinalizat; activarea acestuia pe o sarcină nefinalizată o marchează ca finalizată și îi aplică stilizarea specifică de sarcină finalizată.
- **AC8**: Activarea controlului pe o sarcină finalizată anulează marcarea (revine la nefinalizată), îi elimină stilizarea de sarcină finalizată și o repoziționează în zona sarcinilor nefinalizate conform **AC5**; dacă avea termen anterior zilei de azi, redevine evidențiată ca depășită.

### Editare (`US4`)
- **AC9**: Fiecare sarcină permite intrarea în modul de editare pentru modificarea titlului, priorității și termenului (inclusiv adăugarea unui termen sau ștergerea termenului existent).
- **AC10**: La salvare în modul de editare, se aplică aceleași reguli de validare pentru titlu ca la creare (**AC2**, **AC3**); dacă datele sunt valide, modificările sunt salvate, lista se resortează conform **AC5**, iar starea de sarcină depășită este recalculată imediat.
- **AC11**: Utilizatorul poate anula editarea, caz în care valorile inițiale ale sarcinii rămân neschimbate.

### Ștergere cu confirmare în pagină (`US5`)
- **AC12**: Acțiunea de ștergere a unei sarcini nu elimină sarcina imediat și nu folosește dialogul nativ al browserului (`window.confirm` / `window.alert`); în schimb, afișează o confirmare în pagină (inline sau modal în DOM) cu opțiuni explicite de confirmare și anulare.
- **AC13**: Confirmarea ștergerii elimină definitiv sarcina din listă și actualizează `localStorage`; anularea închide confirmarea și păstrează sarcina neatinsă.

### Evidențiere sarcini depășite (`US6`)
- **AC14**: O sarcină este considerată **depășită** dacă și numai dacă este nefinalizată (`completed === false`), are un termen setat și data calendaristică a termenului este strict anterioară datei curente locale (`termen < azi`).
- **AC15**: Sarcinile depășite sunt evidențiate distinct în interfață (printr-un indicator textual/etichetă vizibilă precum „Depășită” și diferențiere vizuală clară, fără a depinde exclusiv de culoare).
- **AC16**: Sarcinile finalizate cu termen în trecut, sarcinile fără termen și sarcinile cu termen egal cu ziua de azi **nu** sunt marcate ca depășite.

### Filtrare (`US7`)
- **AC17**: Există patru opțiuni de filtrare mutual exclusive: `Toate` (implicit), `Active`, `Finalizate`, `Depășite`, cu indicarea clară a filtrului activ.
- **AC18**: Aplicarea fiecărui filtru afișează exact subsetul corespunzător, păstrând ordinea de sortare din **AC5**:
  - `Toate`: toate sarcinile existente;
  - `Active`: doar sarcinile nefinalizate (include și sarcinile depășite);
  - `Finalizate`: doar sarcinile finalizate;
  - `Depășite`: doar sarcinile nefinalizate cu termen strict anterior zilei de azi.
- **AC19**: Când nu există sarcini pentru filtrul selectat (sau lista este complet goală), se afișează o stare goală clară (mesaj informativ, fără erori).

### Persistență `localStorage` (`US8`)
- **AC20**: Orice operație de creare, finalizare/anulare finalizare, editare sau ștergere salvează imediat noua listă de sarcini în `localStorage`.
- **AC21**: La reîncărcarea paginii, aplicația citește sarcinile din `localStorage`, le restaurează cu toate câmpurile (id, titlu, prioritate, termen, stare finalizare), recalculează starea „depășită” față de data curentă și aplică sortarea din **AC5**.

---

## 4. Cazuri limită (Edge Cases)

### 4.1 Termenul de azi
- O sarcină nefinalizată cu termenul egal cu data curentă (`termen === azi`) **nu** este depășită (condiția este „termen înainte de azi”).
- Această sarcină **nu** este evidențiată ca depășită și **nu** apare în filtrul `Depășite`; ea apare în `Toate` și `Active`.
- La sortare, apare după sarcinile nefinalizate cu termen anterior zilei de azi și înaintea celor cu termen viitor sau fără termen.

### 4.2 Ora `00:00` și fusul orar local
- Termenul reprezintă o dată calendaristică (`YYYY-MM-DD`), fără componentă orară, evaluată în **fusul orar local** al utilizatorului, nu în UTC.
- Parsarea și compararea datelor nu trebuie să sufere de decalaje de fus orar (de ex. `new Date("2026-12-01")` interpretat în UTC poate deveni ziua precedentă sau următoare la `00:00` în alte fusuri orare); comparația trebuie făcută pe date calendaristice locale (`YYYY-MM-DD` local sau an/lună/zi local).
- La ora `00:00:00` locală a unei zile noi, o sarcină nefinalizată cu termenul zilei precedente devine depășită (trebuie să apară ca depășită la reîncărcarea paginii și la recalcularea stării pe noua dată).

### 4.3 Date invalide în `localStorage`
- Dacă în `localStorage` există JSON corupt/malformat, tip neașteptat la rădăcină (ex. obiect, număr, string sau `null` în loc de listă/structură validă), aplicația nu aruncă excepții neprinse și nu afișează ecran gol; pornește în siguranță cu o listă goală (sau structură validă de fallback).
- Dacă lista salvată conține elemente parțial corupte sau cu valori invalide (titlu lipsă/gol/`> 120` caractere, prioritate diferită de `mică | medie | mare`, termen într-un format invalid sau dată inexistentă precum `2026-02-30`, `completed` non-boolean):
  - elementele imposibil de validat sunt ignorate în siguranță fără a bloca restul aplicației;
  - elementele valide rămân utilizabile.
- Dacă `localStorage` nu este disponibil sau aruncă excepție la citire/scriere (ex. mod privat strict, `SecurityError`, `QuotaExceededError`), aplicația continuă să funcționeze în memorie și semnalează sau tratează eroarea grațios fără crash.

### 4.4 Titlu cu HTML și caractere speciale
- Introducerea de markup HTML sau cod potențial periculos în titlu (ex. `<b>Urgent</b>`, `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`) este tratată strict ca **text simplu** (`plain text`), cu escapare automată la randare și fără inserare de HTML brut în DOM.
- Scripturile nu se execută, tagurile HTML nu modifică formatarea paginii, iar utilizatorul vede caracterele literale exact așa cum au fost introduse.
- Limita de 120 de caractere se aplică textului brut al titlului, nu formei sale escapate HTML (ex. `&lt;` nu trebuie să consume 4 caractere din limita de 120 la validare).

### 4.5 Alte cazuri limită
- **Spații albe în titlu**: Un titlu format doar din spații/tab-uri (`"   "`) este respins ca invalid.
- **Limită exactă de caractere**: 1 caracter este valid; 120 de caractere este valid; 121 de caractere este invalid/blocat.
- **Egalitate totală la sortare**: Când două sarcini au același status de finalizare, același termen (sau ambele fără termen) și aceeași prioritate, ordinea trebuie să rămână stabilă și predictibilă (fără salturi aleatorii la re-randare).
- **Modificarea unei sarcini aflate în filtru restrâns**: Dacă utilizatorul este pe filtrul `Active` și marchează o sarcină ca finalizată (sau pe `Depășite` și îi mută termenul în viitor), sarcina dispare imediat din lista filtrată curentă și rămâne accesibilă în `Toate` / filtrul corespunzător.
- **Confirmare de ștergere și editare**: Inițierea ștergerii sau editării pe o sarcină când o altă acțiune de editare/confirmare este deschisă nu trebuie să lase stări inconsistente sau confirmări orfane.

---

## 5. Ce NU intră în scop

Următoarele funcționalități sunt explicit **în afara scopului** acestei specificații:
- Autentificare, conturi de utilizator, sincronizare cloud/server sau partajare între dispozitive/utilizatori.
- Sub-sarcini, descrieri detaliate, etichete/categorii, comentarii sau atașamente.
- Specificarea unei ore exacte pentru termen (termenul este doar la nivel de zi calendaristică).
- Sarcini recurente, mementouri sau notificări (browser push, e-mail, calendar).
- Căutare după text, sortare manuală (drag-and-drop) sau alegerea altor criterii de sortare de către utilizator.
- Acțiune de tip „Undo” după confirmarea ștergerii unei sarcini.
- Import/export de date (JSON, CSV) sau sincronizare între tab-uri în timp real (dacă nu este cerută explicit).

---

## 6. Întrebări deschise

1. **Gestionarea spațiilor albe la capetele titlului**: Titlul introdus trebuie curățat cu `trim()` înainte de verificarea limitei de 120 de caractere și salvare, sau spațiile de la început/sfârșit se păstrează și intră în limita de 120?
2. **Criteriul de departajare la egalitate completă în sortare**: Când două sarcini au același status, același termen (sau ambele sunt fără termen) și aceeași prioritate, care trebuie afișată prima — cea creată mai devreme sau cea creată mai recent?
3. **Ordinea sarcinilor finalizate**: Sarcinile finalizate folosesc exact aceeași sub-sortare (termen crescător, apoi prioritate descrescătoare) sau ar trebui ordonate după momentul finalizării?
4. **Actualizarea stării „depășită” la ora `00:00` fără refresh**: Dacă aplicația rămâne deschisă într-un tab peste miezul nopții, este suficient ca starea „depășită” să se actualizeze la reîncărcare/interacțiune, sau trebuie actualizată automat la trecerea orei `00:00` (de ex. prin timer până la miezul nopții / eveniment `visibilitychange`)?
5. **Comportamentul la date parțial invalide în `localStorage`**: Dacă array-ul din `localStorage` conține sarcini valide amestecate cu o sarcină coruptă, se păstrează sarcinile valide și se elimină doar intrarea invalidă, sau se resetează întreaga listă? Este necesar un mesaj discret de avertizare către utilizator în acest caz?
6. **Persistența filtrului activ**: Filtrul selectat (`Toate`, `Active`, `Finalizate`, `Depășite`) revine mereu la `Toate` după refresh sau trebuie păstrat între reîncărcări (în `localStorage` ori URL)?
7. **UX pentru editare și confirmarea de ștergere**: Se preferă editare inline în rândul sarcinii sau într-un panou/dialog dedicat în pagină, și este permisă editarea unei singure sarcini odată?
