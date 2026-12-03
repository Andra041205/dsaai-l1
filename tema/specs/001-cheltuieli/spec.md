# Specificație — Împărțirea cheltuielilor între colegi

## Scop
Aplicație web pentru un grup de colegi (ex. colegi de cameră/apartament) care adaugă cheltuieli comune, văd soldul fiecăruia și obțin o listă minimă de transferuri prin care se închid datoriile.

## Povești de utilizator
- **US1**: Ca membru al grupului, adaug participanți și înregistrez o cheltuială (cine a plătit, cât, pentru cine) ca să țin evidența.
- **US2**: Ca membru al grupului, văd soldul net al fiecărei persoane și transferurile necesare pentru stingerea datoriilor.
- **US3**: Ca utilizator, păstrez datele și după reîncărcarea paginii, iar datele invalide/corupte nu blochează aplicația.

## Criterii de acceptare (minim 8)
- **AC1**: Sumele se parsează și se calculează în bani întregi (ex. `0,01` sau `0.01` lei = `1` ban), fără erori de virgulă mobilă.
- **AC2**: Sumele <= 0, titlurile goale sau cheltuielile fără niciun participant selectat sunt respinse cu mesaj clar.
- **AC3**: Împărțirea unei sume care nu se divide exact la numărul de participanți distribuie restul de `1` ban pe rând (câte `1` ban per participant) astfel încât suma părților să fie egală cu totalul cheltuielii.
- **AC4**: O persoană care nu este inclusă în lista de participanți ai unei cheltuieli nu are partea ei modificată de acea cheltuială (doar plătitorul și participanții selectați sunt afectați).
- **AC5**: Soldul net al fiecărei persoane este `totalPlătit - totalDatorat`, iar suma tuturor soldurilor din grup este `0`.
- **AC6**: Persoanele cu sold `0` nu apar în transferurile de decontare necesare.
- **AC7**: Algoritmul de decontare generează transferuri (`deLa`, `catre`, `sumaBani`) care închid toate soldurile nenule (debitorii plătesc creditorii exact până la zero).
- **AC8**: Deserializarea din `localStorage` ignoră înregistrările corupte fără a arunca excepții sau a bloca interfața.
- **AC9**: Textele introduse de utilizator (nume, descrieri) sunt randate ca text simplu, niciodată ca HTML interpretat.

## Cazuri limită
- Sume mici de `0,01 lei` (`1` ban) și sume mari.
- Împărțiri care nu se divid exact (ex. `100` bani la `3` persoane -> `34`, `33`, `33` bani).
- Participant exclus dintr-o cheltuială anume.
- Sold zero (deja echilibrat).
- Date corupte sau JSON invalid în `localStorage`.

## Ce NU intră
- Autentificare, conturi în cloud, backend extern sau baze de date la distanță.