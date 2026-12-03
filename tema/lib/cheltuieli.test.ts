import { describe, expect, it } from "vitest";
import {
  adaugaCheltuiala,
  adaugaParticipant,
  calculeazaSolduri,
  calculeazaTransferuri,
  deserializaStareCheltuieli,
  formateazaBaniInLei,
  imparteSumaInBani,
  parseazaSumaInBani,
  type Cheltuiala,
  type Participant,
} from "./cheltuieli";

describe("conversie si formatare bani intregi (AC1, AC2)", () => {
  it("parseaza corect sumele cu virgula, punct si 0,01 lei", () => {
    expect(parseazaSumaInBani("0,01")).toBe(1);
    expect(parseazaSumaInBani("0.01")).toBe(1);
    expect(parseazaSumaInBani("12,5")).toBe(1250);
    expect(parseazaSumaInBani("100")).toBe(10000);
    expect(formateazaBaniInLei(1)).toBe("0,01 lei");
    expect(formateazaBaniInLei(-1250)).toBe("-12,50 lei");
  });

  it("respinge sumele zero, negative sau invalide", () => {
    expect(parseazaSumaInBani("0")).toBeNull();
    expect(parseazaSumaInBani("-5,00")).toBeNull();
    expect(parseazaSumaInBani("abc")).toBeNull();
    expect(parseazaSumaInBani("12,345")).toBeNull();
  });
});

describe("impartirea sumei cu rest in bani intregi (AC3)", () => {
  it("distribuie restul cate 1 ban per participant astfel incat suma sa fie exacta", () => {
    expect(imparteSumaInBani(100, ["p1", "p2", "p3"])).toEqual({
      p1: 34,
      p2: 33,
      p3: 33,
    });
    expect(imparteSumaInBani(2, ["p1", "p2", "p3"])).toEqual({
      p1: 1,
      p2: 1,
      p3: 0,
    });
  });
});

describe("solduri si cazuri limita (AC4, AC5, AC6)", () => {
  const participanti: Participant[] = [
    { id: "ana", nume: "Ana" },
    { id: "ion", nume: "Ion" },
    { id: "maria", nume: "Maria" },
  ];

  it("nu modifica soldul persoanei care nu participa la cheltuiala (AC4)", () => {
    const cheltuieli: Cheltuiala[] = [
      {
        id: "c1",
        descriere: "Pizza",
        sumaBani: 1000,
        platitorId: "ana",
        participantiIds: ["ana", "ion"],
      },
    ];
    const solduri = calculeazaSolduri(participanti, cheltuieli);
    expect(solduri).toEqual({
      ana: 500,
      ion: -500,
      maria: 0,
    });
  });

  it("gestioneaza sold zero si exclude persoanele cu sold 0 din transferuri (AC6)", () => {
    const cheltuieli: Cheltuiala[] = [
      {
        id: "c1",
        descriere: "Cafea",
        sumaBani: 600,
        platitorId: "ana",
        participantiIds: ["ana", "ion"],
      },
      {
        id: "c2",
        descriere: "Apa",
        sumaBani: 600,
        platitorId: "ion",
        participantiIds: ["ana", "ion"],
      },
    ];
    const solduri = calculeazaSolduri(participanti, cheltuieli);
    expect(solduri).toEqual({ ana: 0, ion: 0, maria: 0 });
    expect(calculeazaTransferuri(participanti, solduri)).toEqual([]);
  });
});

describe("lista minima de transferuri (AC7)", () => {
  it("inchide toate datoriile cu numar minim de transferuri", () => {
    const participanti: Participant[] = [
      { id: "ana", nume: "Ana" },
      { id: "ion", nume: "Ion" },
      { id: "maria", nume: "Maria" },
    ];
    const cheltuieli: Cheltuiala[] = [
      {
        id: "c1",
        descriere: "Chirie",
        sumaBani: 30000,
        platitorId: "ana",
        participantiIds: ["ana", "ion", "maria"],
      },
    ];
    const solduri = calculeazaSolduri(participanti, cheltuieli);
    const transferuri = calculeazaTransferuri(participanti, solduri);
    expect(transferuri).toEqual([
      { deLaId: "ion", deLaNume: "Ion", catreId: "ana", catreNume: "Ana", sumaBani: 10000 },
      { deLaId: "maria", deLaNume: "Maria", catreId: "ana", catreNume: "Ana", sumaBani: 10000 },
    ]);
  });
});

describe("validare si deserializare defensiva (AC2, AC8)", () => {
  it("valideaza adaugarea participantilor si a cheltuielilor", () => {
    const p1 = adaugaParticipant([], "  Ana ");
    expect(p1.ok).toBe(true);
    if (!p1.ok) return;
    const dup = adaugaParticipant(p1.participanti, "ana");
    expect(dup.ok).toBe(false);

    const chInvalid = adaugaCheltuiala(p1.participanti, [], {
      descriere: "",
      sumaText: "10",
      platitorId: p1.participanti[0].id,
      participantiIds: [p1.participanti[0].id],
    });
    expect(chInvalid.ok).toBe(false);
  });

  it("ignora datele corupte din localStorage fara erori (AC8)", () => {
    expect(deserializaStareCheltuieli("nu-e-json")).toEqual({
      participanti: [],
      cheltuieli: [],
      corupt: true,
    });
  });
});