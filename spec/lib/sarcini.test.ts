import { describe, expect, it } from "vitest";
import {
  getLocalTodayYmd,
  isSarcinaDepasita,
  isValidCalendarDateYmd,
  msPanaLaMiezulNoptiiLocal,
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
