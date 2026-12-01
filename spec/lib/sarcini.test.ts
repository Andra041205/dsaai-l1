import { describe, expect, it } from "vitest";
import {
  getLocalTodayYmd,
  isSarcinaDepasita,
  isValidCalendarDateYmd,
  msPanaLaMiezulNoptiiLocal,
  valideazaInputSarcina,
  valideazaTitlu,
  type Prioritate,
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
