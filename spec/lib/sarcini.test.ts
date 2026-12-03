import { describe, expect, it } from "vitest";
import {
  adaugaSarcina,
  comparaSarcini,
  comutaFinalizareSarcina,
  editeazaSarcina,
  filtreazaSarcini,
  getLocalTodayYmd,
  isSarcinaDepasita,
  isValidCalendarDateYmd,
  msPanaLaMiezulNoptiiLocal,
  numaraSarciniPeFiltre,
  sorteazaSarcini,
  stergeSarcina,
  valideazaInputSarcina,
  valideazaTitlu,
  citesteSarciniDinStorage,
  deserializaSarcini,
  parseazaSarcina,
  salveazaSarciniInStorage,
  type Prioritate,
  type Sarcina,
} from "./sarcini";

describe("date calendaristice locale și stare depășită", () => {
  describe("getLocalTodayYmd", () => {
    it("formatează YYYY-MM-DD în fusul orar local la începutul și sfârșitul zilei fără decalaj UTC", () => {
      const inceputZi = new Date(2026, 11, 1, 0, 0, 0, 0);
      const sfarsitZi = new Date(2026, 11, 1, 23, 59, 59, 999);

      expect(getLocalTodayYmd(inceputZi)).toBe("2026-12-01");
      expect(getLocalTodayYmd(sfarsitZi)).toBe("2026-12-01");
    });

    it("completează cu zero lunile și zilele de o singură cifră", () => {
      const data = new Date(2026, 0, 5, 14, 30, 0, 0);
      expect(getLocalTodayYmd(data)).toBe("2026-01-05");
    });

    it("returnează un format valid YYYY-MM-DD când este apelată fără argument", () => {
      expect(getLocalTodayYmd()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe("isValidCalendarDateYmd", () => {
    it("acceptă date calendaristice valide, inclusiv 29 februarie în an bisect", () => {
      expect(isValidCalendarDateYmd("2026-12-01")).toBe(true);
      expect(isValidCalendarDateYmd("2024-02-29")).toBe(true);
      expect(isValidCalendarDateYmd("2000-02-29")).toBe(true);
      expect(isValidCalendarDateYmd("2026-01-31")).toBe(true);
    });

    it("respinge formate invalide", () => {
      expect(isValidCalendarDateYmd("01-12-2026")).toBe(false);
      expect(isValidCalendarDateYmd("2026/12/01")).toBe(false);
      expect(isValidCalendarDateYmd("2026-1-1")).toBe(false);
      expect(isValidCalendarDateYmd("2026-12-01T00:00:00Z")).toBe(false);
      expect(isValidCalendarDateYmd("")).toBe(false);
    });

    it("respinge date calendaristice inexistente", () => {
      expect(isValidCalendarDateYmd("2026-02-30")).toBe(false);
      expect(isValidCalendarDateYmd("2026-02-29")).toBe(false);
      expect(isValidCalendarDateYmd("2026-04-31")).toBe(false);
      expect(isValidCalendarDateYmd("2026-13-01")).toBe(false);
      expect(isValidCalendarDateYmd("2026-00-10")).toBe(false);
      expect(isValidCalendarDateYmd("2026-01-00")).toBe(false);
    });
  });

  describe("isSarcinaDepasita", () => {
    const todayYmd = "2026-12-01";

    it("returnează true pentru sarcină nefinalizată cu termen strict anterior zilei de azi (AC14)", () => {
      expect(
        isSarcinaDepasita({ completed: false, termen: "2026-11-30" }, todayYmd),
      ).toBe(true);
    });

    it("returnează false pentru termen egal cu ziua de azi (Edge 4.1, AC16)", () => {
      expect(
        isSarcinaDepasita({ completed: false, termen: "2026-12-01" }, todayYmd),
      ).toBe(false);
    });

    it("returnează false pentru termen în viitor", () => {
      expect(
        isSarcinaDepasita({ completed: false, termen: "2026-12-02" }, todayYmd),
      ).toBe(false);
    });

    it("returnează false pentru sarcină fără termen (AC16)", () => {
      expect(
        isSarcinaDepasita({ completed: false, termen: null }, todayYmd),
      ).toBe(false);
    });

    it("returnează false pentru sarcină finalizată cu termen în trecut (AC16)", () => {
      expect(
        isSarcinaDepasita({ completed: true, termen: "2026-11-30" }, todayYmd),
      ).toBe(false);
    });
  });

  describe("msPanaLaMiezulNoptiiLocal", () => {
    it("returnează intervalul pozitiv exact până la următorul 00:00:00.050 local", () => {
      const cuUnMinutInainte = new Date(2026, 11, 1, 23, 59, 0, 0);
      const cuOSecundaInainte = new Date(2026, 11, 1, 23, 59, 59, 0);

      expect(msPanaLaMiezulNoptiiLocal(cuUnMinutInainte)).toBe(60_050);
      expect(msPanaLaMiezulNoptiiLocal(cuOSecundaInainte)).toBe(1_050);
    });

    it("returnează un interval pozitiv când este apelată fără argument", () => {
      const ms = msPanaLaMiezulNoptiiLocal();
      expect(ms).toBeGreaterThan(0);
    });
  });
});

describe("validare titlu și input sarcină", () => {
  describe("valideazaTitlu", () => {
    it("respinge titlul gol sau format exclusiv din spații albe (AC2)", () => {
      for (const gol of ["", "   ", "\t\n "]) {
        const res = valideazaTitlu(gol);
        expect(res.valid).toBe(false);
        if (!res.valid) {
          expect(res.error.trim().length).toBeGreaterThan(0);
        }
      }
    });

    it("acceptă titlu de 1 caracter și exact 120 de caractere (AC3, Edge 4.5)", () => {
      expect(valideazaTitlu("a")).toEqual({ valid: true, titlu: "a" });

      const titlu120 = "a".repeat(120);
      expect(valideazaTitlu(titlu120)).toEqual({ valid: true, titlu: titlu120 });
    });

    it("aplică trim() înainte de măsurarea lungimii și returnează titlul curățat", () => {
      expect(valideazaTitlu("  abc  ")).toEqual({ valid: true, titlu: "abc" });

      const titlu120CuSpatii = `  ${"a".repeat(120)}  `;
      expect(valideazaTitlu(titlu120CuSpatii)).toEqual({
        valid: true,
        titlu: "a".repeat(120),
      });
    });

    it("respinge titlu cu 121 de caractere după trim() (AC3)", () => {
      const res = valideazaTitlu("a".repeat(121));
      expect(res.valid).toBe(false);
      if (!res.valid) {
        expect(res.error.trim().length).toBeGreaterThan(0);
      }
    });

    it("păstrează intact HTML-ul potențial periculos și măsoară limita de 120 pe textul brut (Edge 4.4)", () => {
      expect(valideazaTitlu("<script>alert(1)</script>")).toEqual({
        valid: true,
        titlu: "<script>alert(1)</script>",
      });
      expect(valideazaTitlu("<img src=x onerror=alert(1)>")).toEqual({
        valid: true,
        titlu: "<img src=x onerror=alert(1)>",
      });

      const html120 = "<" + "a".repeat(118) + ">";
      expect(html120).toHaveLength(120);
      expect(valideazaTitlu(html120)).toEqual({ valid: true, titlu: html120 });
    });
  });

  describe("valideazaInputSarcina", () => {
    it("aplică prioritatea implicită 'medie' și normalizează termenul absent/gol la null (AC1)", () => {
      expect(valideazaInputSarcina({ titlu: "Cumpără pâine" })).toEqual({
        valid: true,
        data: {
          titlu: "Cumpără pâine",
          prioritate: "medie",
          termen: null,
        },
      });

      expect(
        valideazaInputSarcina({
          titlu: "  Plătește factura  ",
          prioritate: "mare",
          termen: "",
        }),
      ).toEqual({
        valid: true,
        data: {
          titlu: "Plătește factura",
          prioritate: "mare",
          termen: null,
        },
      });

      expect(
        valideazaInputSarcina({
          titlu: "Sună medicul",
          prioritate: "mică",
          termen: null,
        }),
      ).toEqual({
        valid: true,
        data: {
          titlu: "Sună medicul",
          prioritate: "mică",
          termen: null,
        },
      });
    });

    it("acceptă un input complet cu termen calendaristic valid", () => {
      expect(
        valideazaInputSarcina({
          titlu: "Trimite raportul",
          prioritate: "mare",
          termen: "2026-12-15",
        }),
      ).toEqual({
        valid: true,
        data: {
          titlu: "Trimite raportul",
          prioritate: "mare",
          termen: "2026-12-15",
        },
      });
    });

    it("respinge o prioritate necunoscută", () => {
      const res = valideazaInputSarcina({
        titlu: "Sarcină validă",
        prioritate: "urgentă" as unknown as Prioritate,
      });

      expect(res.valid).toBe(false);
      if (!res.valid) {
        expect(res.errors.prioritate).toBeTruthy();
      }
    });

    it("respinge un termen calendaristic invalid", () => {
      for (const termenInvalid of ["2026-02-30", "01-12-2026"]) {
        const res = valideazaInputSarcina({
          titlu: "Sarcină validă",
          termen: termenInvalid,
        });

        expect(res.valid).toBe(false);
        if (!res.valid) {
          expect(res.errors.termen).toBeTruthy();
        }
      }
    });

    it("respinge titlul invalid în inputul de sarcină (AC2, AC3, AC10)", () => {
      const resGol = valideazaInputSarcina({
        titlu: "   ",
        prioritate: "medie",
        termen: "2026-12-15",
      });
      expect(resGol.valid).toBe(false);
      if (!resGol.valid) {
        expect(resGol.errors.titlu).toBeTruthy();
      }

      const resLung = valideazaInputSarcina({
        titlu: "a".repeat(121),
      });
      expect(resLung.valid).toBe(false);
      if (!resLung.valid) {
        expect(resLung.errors.titlu).toBeTruthy();
      }
    });

    it("raportează toate erorile de câmp când mai multe câmpuri sunt invalide", () => {
      const res = valideazaInputSarcina({
        titlu: "",
        prioritate: "critic" as unknown as Prioritate,
        termen: "2026-02-30",
      });

      expect(res.valid).toBe(false);
      if (!res.valid) {
        expect(res.errors.titlu).toBeTruthy();
        expect(res.errors.prioritate).toBeTruthy();
        expect(res.errors.termen).toBeTruthy();
      }
    });
  });
});

describe("sortare deterministă, filtrare și contoare", () => {
  const todayYmd = "2026-12-01";

  function maSarcina(overrides: Partial<Sarcina> & { id: string }): Sarcina {
    return {
      titlu: `Sarcină ${overrides.id}`,
      prioritate: "medie",
      termen: null,
      completed: false,
      createdAt: 1000,
      ...overrides,
    };
  }

  describe("comparaSarcini și sorteazaSarcini", () => {
    it("plasează sarcinile nefinalizate înaintea celor finalizate (AC5)", () => {
      const finalizataUrgenta = maSarcina({
        id: "fin",
        completed: true,
        termen: "2026-11-01",
        prioritate: "mare",
        createdAt: 100,
      });
      const activaFaraTermen = maSarcina({
        id: "act",
        completed: false,
        termen: null,
        prioritate: "mică",
        createdAt: 5000,
      });

      expect(comparaSarcini(activaFaraTermen, finalizataUrgenta)).toBeLessThan(0);
      expect(comparaSarcini(finalizataUrgenta, activaFaraTermen)).toBeGreaterThan(0);

      const sortate = sorteazaSarcini([finalizataUrgenta, activaFaraTermen]);
      expect(sortate.map((s) => s.id)).toEqual(["act", "fin"]);
    });

    it("sortează după termen crescător cu null la final și poziționează termenul de azi între trecute și viitoare (AC5, Edge 4.1)", () => {
      const faraTermen = maSarcina({ id: "fara", termen: null, prioritate: "mare" });
      const viitor = maSarcina({ id: "viitor", termen: "2026-12-05", prioritate: "mare" });
      const azi = maSarcina({ id: "azi", termen: "2026-12-01", prioritate: "mică" });
      const trecut = maSarcina({ id: "trecut", termen: "2026-11-28", prioritate: "mică" });

      const sortate = sorteazaSarcini([faraTermen, viitor, azi, trecut]);
      expect(sortate.map((s) => s.id)).toEqual(["trecut", "azi", "viitor", "fara"]);
    });

    it("sortează descrescător după prioritate (mare > medie > mică) la același termen sau fără termen (AC5)", () => {
      const cuTermenMica = maSarcina({ id: "t-mica", termen: "2026-12-10", prioritate: "mică" });
      const cuTermenMare = maSarcina({ id: "t-mare", termen: "2026-12-10", prioritate: "mare" });
      const cuTermenMedie = maSarcina({ id: "t-medie", termen: "2026-12-10", prioritate: "medie" });

      const faraMica = maSarcina({ id: "n-mica", termen: null, prioritate: "mică" });
      const faraMare = maSarcina({ id: "n-mare", termen: null, prioritate: "mare" });
      const faraMedie = maSarcina({ id: "n-medie", termen: null, prioritate: "medie" });

      const sortate = sorteazaSarcini([
        faraMica,
        cuTermenMica,
        faraMedie,
        cuTermenMedie,
        faraMare,
        cuTermenMare,
      ]);

      expect(sortate.map((s) => s.id)).toEqual([
        "t-mare",
        "t-medie",
        "t-mica",
        "n-mare",
        "n-medie",
        "n-mica",
      ]);
    });

    it("aplică aceleași reguli de sub-sortare și în grupul sarcinilor finalizate", () => {
      const finFara = maSarcina({ id: "fin-fara", completed: true, termen: null, prioritate: "mare" });
      const finTarziu = maSarcina({ id: "fin-tarziu", completed: true, termen: "2026-12-15", prioritate: "mare" });
      const finDevremeMica = maSarcina({ id: "fin-devreme-mica", completed: true, termen: "2026-12-02", prioritate: "mică" });
      const finDevremeMare = maSarcina({ id: "fin-devreme-mare", completed: true, termen: "2026-12-02", prioritate: "mare" });

      const sortate = sorteazaSarcini([finFara, finTarziu, finDevremeMica, finDevremeMare]);
      expect(sortate.map((s) => s.id)).toEqual([
        "fin-devreme-mare",
        "fin-devreme-mica",
        "fin-tarziu",
        "fin-fara",
      ]);
    });

    it("departajează determinist pe createdAt crescător, apoi id crescător (Edge 4.5)", () => {
      const s1 = maSarcina({ id: "b", termen: "2026-12-05", prioritate: "medie", createdAt: 100 });
      const s2 = maSarcina({ id: "a", termen: "2026-12-05", prioritate: "medie", createdAt: 200 });
      const s3 = maSarcina({ id: "c", termen: "2026-12-05", prioritate: "medie", createdAt: 200 });

      expect(comparaSarcini(s1, s2)).toBeLessThan(0);
      expect(comparaSarcini(s2, s3)).toBeLessThan(0);
      expect(comparaSarcini(s2, s2)).toBe(0);

      const sortate = sorteazaSarcini([s3, s2, s1]);
      expect(sortate.map((s) => s.id)).toEqual(["b", "a", "c"]);
    });

    it("nu mută array-ul original la sortare", () => {
      const prima = maSarcina({ id: "prima", termen: null });
      const aDoua = maSarcina({ id: "a-doua", termen: "2026-12-01" });
      const original = [prima, aDoua];

      const sortate = sorteazaSarcini(original);

      expect(sortate).not.toBe(original);
      expect(original.map((s) => s.id)).toEqual(["prima", "a-doua"]);
      expect(sortate.map((s) => s.id)).toEqual(["a-doua", "prima"]);
    });
  });

  describe("filtreazaSarcini", () => {
    const depasitaVeche = maSarcina({ id: "dep-1", termen: "2026-11-20", prioritate: "mică" });
    const depasitaRecenta = maSarcina({ id: "dep-2", termen: "2026-11-30", prioritate: "mare" });
    const termenAzi = maSarcina({ id: "azi", termen: "2026-12-01", prioritate: "medie" });
    const termenViitor = maSarcina({ id: "viitor", termen: "2026-12-10", prioritate: "mare" });
    const faraTermen = maSarcina({ id: "fara", termen: null, prioritate: "mare" });
    const finalizataTrecut = maSarcina({ id: "fin-1", termen: "2026-11-15", completed: true });
    const finalizataFara = maSarcina({ id: "fin-2", termen: null, completed: true });

    const listaNesortata = [
      finalizataFara,
      faraTermen,
      termenViitor,
      depasitaRecenta,
      finalizataTrecut,
      termenAzi,
      depasitaVeche,
    ];

    it("returnează toate sarcinile sortate conform AC5 pentru filtrul 'toate' (AC17, AC18)", () => {
      expect(
        filtreazaSarcini(listaNesortata, "toate", todayYmd).map((s) => s.id),
      ).toEqual([
        "dep-1",
        "dep-2",
        "azi",
        "viitor",
        "fara",
        "fin-1",
        "fin-2",
      ]);
    });

    it("include toate sarcinile nefinalizate (trecut, azi, viitor, fără termen) pentru filtrul 'active' în ordinea AC5 (AC18)", () => {
      expect(
        filtreazaSarcini(listaNesortata, "active", todayYmd).map((s) => s.id),
      ).toEqual(["dep-1", "dep-2", "azi", "viitor", "fara"]);
    });

    it("include doar sarcinile finalizate pentru filtrul 'finalizate' în ordinea AC5 (AC18)", () => {
      expect(
        filtreazaSarcini(listaNesortata, "finalizate", todayYmd).map((s) => s.id),
      ).toEqual(["fin-1", "fin-2"]);
    });

    it("include doar sarcinile nefinalizate cu termen strict < todayYmd pentru filtrul 'depasite' (AC18, Edge 4.1)", () => {
      expect(
        filtreazaSarcini(listaNesortata, "depasite", todayYmd).map((s) => s.id),
      ).toEqual(["dep-1", "dep-2"]);
    });

    it("returnează [] fără erori pe listă goală sau când niciun element nu corespunde filtrului (AC19)", () => {
      expect(filtreazaSarcini([], "toate", todayYmd)).toEqual([]);
      expect(filtreazaSarcini([], "depasite", todayYmd)).toEqual([]);

      const doarActiveLaZi = [termenAzi, termenViitor, faraTermen];
      expect(filtreazaSarcini(doarActiveLaZi, "finalizate", todayYmd)).toEqual([]);
      expect(filtreazaSarcini(doarActiveLaZi, "depasite", todayYmd)).toEqual([]);
    });
  });

  describe("numaraSarciniPeFiltre", () => {
    it("calculează contoare exacte pentru toate cele 4 filtre (AC17, AC18)", () => {
      const sarcini: Sarcina[] = [
        maSarcina({ id: "1", termen: "2026-11-30", completed: false }),
        maSarcina({ id: "2", termen: "2026-12-01", completed: false }),
        maSarcina({ id: "3", termen: "2026-12-05", completed: false }),
        maSarcina({ id: "4", termen: null, completed: false }),
        maSarcina({ id: "5", termen: "2026-11-20", completed: true }),
        maSarcina({ id: "6", termen: null, completed: true }),
      ];

      expect(numaraSarciniPeFiltre(sarcini, todayYmd)).toEqual({
        toate: 6,
        active: 4,
        finalizate: 2,
        depasite: 1,
      });
    });

    it("returnează zero pentru toate filtrele când lista este goală", () => {
      expect(numaraSarciniPeFiltre([], todayYmd)).toEqual({
        toate: 0,
        active: 0,
        finalizate: 0,
        depasite: 0,
      });
    });
  });
});

const maSarcina = (
  partial: Partial<Sarcina> & Pick<Sarcina, "id" | "titlu">
): Sarcina => ({
  id: partial.id,
  titlu: partial.titlu,
  prioritate: partial.prioritate ?? "medie",
  termen: partial.termen ?? null,
  completed: partial.completed ?? false,
  createdAt: partial.createdAt ?? 1000,
});

describe("CRUD imutabil si resortare automata (AC2-AC4, AC6-AC11, AC13, Edge 4.5)", () => {
  const azi = "2026-12-03";

  it("adaugaSarcina creeaza cu completed: false, pozitioneaza sortat si respinge titlu invalid fara mutatie (AC2-AC4, AC6)", () => {
    const initiala: Sarcina[] = [
      maSarcina({ id: "1", titlu: "Curs", prioritate: "mică", termen: "2026-12-05", createdAt: 10 }),
      maSarcina({ id: "2", titlu: "Laborator", prioritate: "mare", termen: "2026-12-05", createdAt: 20 }),
    ];
    const snapshot = JSON.stringify(initiala);

    const invalidGol = adaugaSarcina(initiala, { titlu: "   " }, { id: "3", now: 30 });
    expect(invalidGol.ok).toBe(false);
    expect(JSON.stringify(initiala)).toBe(snapshot);

    const invalidLung = adaugaSarcina(initiala, { titlu: "a".repeat(121) }, { id: "3", now: 30 });
    expect(invalidLung.ok).toBe(false);
    expect(JSON.stringify(initiala)).toBe(snapshot);

    const rez = adaugaSarcina(
      initiala,
      { titlu: "  Examen  ", prioritate: "medie", termen: "2026-12-05" },
      { id: "3", now: 30 }
    );
    expect(rez.ok).toBe(true);
    if (!rez.ok) return;

    expect(rez.sarcinaNoua.titlu).toBe("Examen");
    expect(rez.sarcinaNoua.completed).toBe(false);
    expect(rez.sarcini.map((s) => s.id)).toEqual(["2", "3", "1"]);
    expect(JSON.stringify(initiala)).toBe(snapshot);
  });

  it("comutaFinalizareSarcina muta la finalizate si revine cu depasita reactivata la debifare (AC7, AC8, Edge 4.5)", () => {
    const initiala: Sarcina[] = [
      maSarcina({ id: "1", titlu: "Restanta", prioritate: "mare", termen: "2026-11-20", completed: false, createdAt: 1 }),
      maSarcina({ id: "2", titlu: "Proiect", prioritate: "medie", termen: "2026-12-10", completed: false, createdAt: 2 }),
    ];

    const bifata = comutaFinalizareSarcina(initiala, "1");
    expect(bifata.find((s) => s.id === "1")?.completed).toBe(true);
    expect(isSarcinaDepasita(bifata.find((s) => s.id === "1")!, azi)).toBe(false);
    expect(bifata[bifata.length - 1].id).toBe("1");

    const debifata = comutaFinalizareSarcina(bifata, "1");
    const revenita = debifata.find((s) => s.id === "1")!;
    expect(revenita.completed).toBe(false);
    expect(isSarcinaDepasita(revenita, azi)).toBe(true);
    expect(debifata[0].id).toBe("1");
  });

  it("editeazaSarcina actualizeaza campurile, adauga/sterge termen, resorteaza si respinge titlu invalid (AC9-AC11, Edge 4.5)", () => {
    const initiala: Sarcina[] = [
      maSarcina({ id: "1", titlu: "Task A", prioritate: "mică", termen: null, createdAt: 1 }),
      maSarcina({ id: "2", titlu: "Task B", prioritate: "medie", termen: "2026-12-10", createdAt: 2 }),
    ];
    const snapshot = JSON.stringify(initiala);

    const cuTermen = editeazaSarcina(initiala, "1", {
      titlu: "Task A nou",
      prioritate: "mare",
      termen: "2026-11-25",
    });
    expect(cuTermen.ok).toBe(true);
    if (!cuTermen.ok) return;
    expect(cuTermen.sarcini[0].id).toBe("1");
    expect(cuTermen.sarcini[0].termen).toBe("2026-11-25");
    expect(isSarcinaDepasita(cuTermen.sarcini[0], azi)).toBe(true);

    const faraTermen = editeazaSarcina(cuTermen.sarcini, "1", {
      titlu: "Task A fara termen",
      prioritate: "mare",
      termen: null,
    });
    expect(faraTermen.ok).toBe(true);
    if (!faraTermen.ok) return;
    expect(faraTermen.sarcini.find((s) => s.id === "1")?.termen).toBeNull();
    expect(isSarcinaDepasita(faraTermen.sarcini.find((s) => s.id === "1")!, azi)).toBe(false);

    const invalid = editeazaSarcina(initiala, "2", {
      titlu: "   ",
      prioritate: "mare",
      termen: "2026-12-10",
    });
    expect(invalid.ok).toBe(false);
    expect(JSON.stringify(initiala)).toBe(snapshot);
  });

  it("stergeSarcina elimina doar tinta si filtrele reflecta tranzitiile active/depasite (AC13, Edge 4.5)", () => {
    const sarcini: Sarcina[] = [
      maSarcina({ id: "1", titlu: "Depasita", prioritate: "mare", termen: "2026-11-01", completed: false, createdAt: 1 }),
      maSarcina({ id: "2", titlu: "Activa", prioritate: "medie", termen: "2026-12-10", completed: false, createdAt: 2 }),
    ];

    const dupaStergere = stergeSarcina(sarcini, "1");
    expect(dupaStergere.map((s) => s.id)).toEqual(["2"]);
    expect(sarcini.length).toBe(2);

    const mutataInViitor = editeazaSarcina(sarcini, "1", {
      titlu: "Depasita",
      prioritate: "mare",
      termen: "2026-12-20",
    });
    expect(mutataInViitor.ok).toBe(true);
    if (mutataInViitor.ok) {
      expect(filtreazaSarcini(mutataInViitor.sarcini, "depasite", azi).map((s) => s.id)).toEqual([]);
    }
  });
});

describe("deserializare defensiva si adaptoare localStorage (AC20, AC21, Edge 4.3)", () => {
  const createMemoryStorage = (initial: Record<string, string> = {}) => {
    const store = new Map<string, string>(Object.entries(initial));
    return {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
  };

  it("parseazaSarcina valideaza campurile si respinge valori invalide (AC20, AC21)", () => {
    const valid = parseazaSarcina({
      id: "s-1",
      titlu: "  Temă DSAAI  ",
      prioritate: "mare",
      termen: "2026-12-10",
      completed: false,
      createdAt: 1700000000000,
    });
    expect(valid).toEqual({
      id: "s-1",
      titlu: "Temă DSAAI",
      prioritate: "mare",
      termen: "2026-12-10",
      completed: false,
      createdAt: 1700000000000,
    });

    expect(parseazaSarcina({ id: "1", titlu: "x", prioritate: "mare", termen: null, completed: "false", createdAt: 1 })).toBeNull();
    expect(parseazaSarcina({ id: "1", titlu: "x", prioritate: "mare", termen: "2026-02-30", completed: false, createdAt: 1 })).toBeNull();
    expect(parseazaSarcina({ id: "1", titlu: "x", prioritate: "urgentă", termen: null, completed: false, createdAt: 1 })).toBeNull();
    expect(parseazaSarcina({ id: "1", titlu: "   ", prioritate: "medie", termen: null, completed: false, createdAt: 1 })).toBeNull();
  });

  it("deserializaSarcini trateaza null, JSON corupt, non-array si elemente mixte (AC20, AC21)", () => {
    expect(deserializaSarcini(null)).toEqual({
      sarcini: [],
      corupteIgnorate: 0,
      eroareRadacina: false,
    });

    expect(deserializaSarcini("{bad").eroareRadacina).toBe(true);
    expect(deserializaSarcini('{"a":1}').eroareRadacina).toBe(true);

    const mixt = deserializaSarcini(
      JSON.stringify([
        { id: "1", titlu: "Bună", prioritate: "medie", termen: null, completed: false, createdAt: 10 },
        { id: "", titlu: "Stricată", prioritate: "medie", termen: null, completed: false, createdAt: 20 },
      ])
    );
    expect(mixt.eroareRadacina).toBe(false);
    expect(mixt.corupteIgnorate).toBe(1);
    expect(mixt.sarcini.map((s) => s.id)).toEqual(["1"]);
  });

  it("citesteSarciniDinStorage si salveazaSarciniInStorage sunt reziliente la erori de storage (Edge 4.3)", () => {
    const storage = createMemoryStorage();
    const lista: Sarcina[] = [
      { id: "1", titlu: "Sarcină", prioritate: "medie", termen: null, completed: false, createdAt: 1 },
    ];

    expect(salveazaSarciniInStorage(storage, lista).ok).toBe(true);
    expect(citesteSarciniDinStorage(storage).sarcini).toEqual(lista);

    expect(citesteSarciniDinStorage(null).storageIndisponibil).toBe(true);
    expect(salveazaSarciniInStorage(null, lista).ok).toBe(false);

    const throwingStorage = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(citesteSarciniDinStorage(throwingStorage).storageIndisponibil).toBe(true);
    expect(salveazaSarciniInStorage(throwingStorage, lista).ok).toBe(false);
  });
});