export interface Participant {
  id: string;
  nume: string;
}

export interface Cheltuiala {
  id: string;
  descriere: string;
  sumaBani: number;
  platitorId: string;
  participantiIds: string[];
}

export interface Transfer {
  deLaId: string;
  deLaNume: string;
  catreId: string;
  catreNume: string;
  sumaBani: number;
}

export interface StareCheltuieli {
  participanti: Participant[];
  cheltuieli: Cheltuiala[];
  corupt: boolean;
}

export const CHEIE_STORAGE_CHELTUIELI = "tema.cheltuieli.v1";

export function parseazaSumaInBani(text: string): number | null {
  const curat = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(curat)) {
    return null;
  }

  const [leiPart, baniPart = ""] = curat.split(".");
  const lei = Number.parseInt(leiPart, 10);
  const bani = Number.parseInt(baniPart.padEnd(2, "0"), 10);
  const totalBani = lei * 100 + bani;

  if (!Number.isSafeInteger(totalBani) || totalBani <= 0) {
    return null;
  }

  return totalBani;
}

export function formateazaBaniInLei(sumaBani: number): string {
  const semn = sumaBani < 0 ? "-" : "";
  const abs = Math.abs(Math.round(sumaBani));
  const lei = Math.floor(abs / 100);
  const bani = String(abs % 100).padStart(2, "0");
  return `${semn}${lei},${bani} lei`;
}

export function imparteSumaInBani(
  sumaBani: number,
  participantiIds: readonly string[]
): Record<string, number> {
  const unici = Array.from(new Set(participantiIds));
  if (unici.length === 0 || sumaBani <= 0) {
    return {};
  }

  const cotaBaza = Math.floor(sumaBani / unici.length);
  const rest = sumaBani % unici.length;
  const rezultat: Record<string, number> = {};

  unici.forEach((id, idx) => {
    rezultat[id] = cotaBaza + (idx < rest ? 1 : 0);
  });

  return rezultat;
}

export function calculeazaSolduri(
  participanti: readonly Participant[],
  cheltuieli: readonly Cheltuiala[]
): Record<string, number> {
  const solduri: Record<string, number> = {};
  for (const p of participanti) {
    solduri[p.id] = 0;
  }

  for (const ch of cheltuieli) {
    if (!(ch.platitorId in solduri)) {
      continue;
    }
    const eligibili = ch.participantiIds.filter((id) => id in solduri);
    if (eligibili.length === 0 || ch.sumaBani <= 0) {
      continue;
    }

    solduri[ch.platitorId] += ch.sumaBani;
    const cote = imparteSumaInBani(ch.sumaBani, eligibili);
    for (const [id, cota] of Object.entries(cote)) {
      solduri[id] -= cota;
    }
  }

  return solduri;
}

export function calculeazaTransferuri(
  participanti: readonly Participant[],
  solduri: Record<string, number>
): Transfer[] {
  const numeById = new Map(participanti.map((p) => [p.id, p.nume]));

  const debitori: { id: string; suma: number }[] = [];
  const creditori: { id: string; suma: number }[] = [];

  for (const p of participanti) {
    const sold = solduri[p.id] ?? 0;
    if (sold < 0) {
      debitori.push({ id: p.id, suma: -sold });
    } else if (sold > 0) {
      creditori.push({ id: p.id, suma: sold });
    }
  }

  debitori.sort((a, b) => b.suma - a.suma || a.id.localeCompare(b.id));
  creditori.sort((a, b) => b.suma - a.suma || a.id.localeCompare(b.id));

  const transferuri: Transfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debitori.length && j < creditori.length) {
    const d = debitori[i];
    const c = creditori[j];
    const sumaTransfer = Math.min(d.suma, c.suma);

    if (sumaTransfer > 0) {
      transferuri.push({
        deLaId: d.id,
        deLaNume: numeById.get(d.id) ?? d.id,
        catreId: c.id,
        catreNume: numeById.get(c.id) ?? c.id,
        sumaBani: sumaTransfer,
      });
    }

    d.suma -= sumaTransfer;
    c.suma -= sumaTransfer;

    if (d.suma === 0) i += 1;
    if (c.suma === 0) j += 1;
  }

  return transferuri;
}

export function adaugaParticipant(
  existenti: readonly Participant[],
  numeRaw: string,
  idNou: string = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `p-${Date.now()}-${existenti.length}`
): { ok: true; participanti: Participant[] } | { ok: false; error: string } {
  const nume = numeRaw.trim().replace(/\s+/g, " ");
  if (nume.length === 0) {
    return { ok: false, error: "Numele participantului este obligatoriu." };
  }
  if (nume.length > 50) {
    return { ok: false, error: "Numele poate avea cel mult 50 de caractere." };
  }
  const duplicat = existenti.some(
    (p) => p.nume.toLocaleLowerCase("ro-RO") === nume.toLocaleLowerCase("ro-RO")
  );
  if (duplicat) {
    return { ok: false, error: "Există deja un participant cu acest nume." };
  }

  return {
    ok: true,
    participanti: [...existenti, { id: idNou, nume }],
  };
}

export function adaugaCheltuiala(
  participanti: readonly Participant[],
  existente: readonly Cheltuiala[],
  input: {
    descriere: string;
    sumaText: string;
    platitorId: string;
    participantiIds: readonly string[];
  },
  idNou: string = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `c-${Date.now()}-${existente.length}`
): { ok: true; cheltuieli: Cheltuiala[] } | { ok: false; error: string } {
  const descriere = input.descriere.trim().replace(/\s+/g, " ");
  if (descriere.length === 0) {
    return { ok: false, error: "Descrierea cheltuielii este obligatorie." };
  }
  if (descriere.length > 120) {
    return { ok: false, error: "Descrierea poate avea cel mult 120 de caractere." };
  }

  const sumaBani = parseazaSumaInBani(input.sumaText);
  if (sumaBani === null) {
    return {
      ok: false,
      error: "Introdu o sumă validă mai mare decât 0 (ex: 45,50).",
    };
  }

  const idSet = new Set(participanti.map((p) => p.id));
  if (!idSet.has(input.platitorId)) {
    return { ok: false, error: "Selectează un plătitor valid." };
  }

  const participantiValizi = Array.from(
    new Set(input.participantiIds.filter((id) => idSet.has(id)))
  );
  if (participantiValizi.length === 0) {
    return {
      ok: false,
      error: "Selectează cel puțin un participant pentru această cheltuială.",
    };
  }

  return {
    ok: true,
    cheltuieli: [
      ...existente,
      {
        id: idNou,
        descriere,
        sumaBani,
        platitorId: input.platitorId,
        participantiIds: participantiValizi,
      },
    ],
  };
}

export function deserializaStareCheltuieli(raw: string | null): StareCheltuieli {
  if (raw === null) {
    return { participanti: [], cheltuieli: [], corupt: false };
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") {
      return { participanti: [], cheltuieli: [], corupt: true };
    }

    if (!Array.isArray(parsed.participanti) || !Array.isArray(parsed.cheltuieli)) {
      return { participanti: [], cheltuieli: [], corupt: true };
    }

    let corupt = false;
    const participanti: Participant[] = [];
    for (const item of parsed.participanti) {
      if (
        item &&
        typeof item === "object" &&
        typeof (item as Participant).id === "string" &&
        typeof (item as Participant).nume === "string" &&
        (item as Participant).nume.trim().length > 0
      ) {
        participanti.push({
          id: (item as Participant).id,
          nume: (item as Participant).nume.trim(),
        });
      } else {
        corupt = true;
      }
    }

    const validIds = new Set(participanti.map((p) => p.id));
    const cheltuieli: Cheltuiala[] = [];
    for (const item of parsed.cheltuieli) {
      const ch = item as Cheltuiala;
      if (
        ch &&
        typeof ch === "object" &&
        typeof ch.id === "string" &&
        typeof ch.descriere === "string" &&
        ch.descriere.trim().length > 0 &&
        typeof ch.sumaBani === "number" &&
        Number.isSafeInteger(ch.sumaBani) &&
        ch.sumaBani > 0 &&
        typeof ch.platitorId === "string" &&
        validIds.has(ch.platitorId) &&
        Array.isArray(ch.participantiIds)
      ) {
        const pIds = ch.participantiIds.filter(
          (id): id is string => typeof id === "string" && validIds.has(id)
        );
        if (pIds.length > 0) {
          cheltuieli.push({
            id: ch.id,
            descriere: ch.descriere.trim(),
            sumaBani: ch.sumaBani,
            platitorId: ch.platitorId,
            participantiIds: Array.from(new Set(pIds)),
          });
        } else {
          corupt = true;
        }
      } else {
        corupt = true;
      }
    }

    return { participanti, cheltuieli, corupt };
  } catch {
    return { participanti: [], cheltuieli: [], corupt: true };
  }
}