"use client";

import { useEffect, useState } from "react";
import {
  adaugaCheltuiala,
  adaugaParticipant,
  calculeazaSolduri,
  calculeazaTransferuri,
  CHEIE_STORAGE_CHELTUIELI,
  deserializaStareCheltuieli,
  formateazaBaniInLei,
  type Cheltuiala,
  type Participant,
} from "../../lib/cheltuieli";
import styles from "../page.module.css";

export function CheltuieliApp() {
  const [participanti, setParticipanti] = useState<Participant[]>([]);
  const [cheltuieli, setCheltuieli] = useState<Cheltuiala[]>([]);
  const [alertaStorage, setAlertaStorage] = useState<string | null>(null);

  const [numeNou, setNumeNou] = useState("");
  const [eroareParticipant, setEroareParticipant] = useState<string | null>(null);

  const [descriere, setDescriere] = useState("");
  const [sumaText, setSumaText] = useState("");
  const [platitorId, setPlatitorId] = useState("");
  const [selectatiIds, setSelectatiIds] = useState<string[]>([]);
  const [eroareCheltuiala, setEroareCheltuiala] = useState<string | null>(null);

  const persistaInStorage = (
    urmParticipanti: Participant[],
    urmCheltuieli: Cheltuiala[]
  ) => {
    try {
      window.localStorage.setItem(
        CHEIE_STORAGE_CHELTUIELI,
        JSON.stringify({
          participanti: urmParticipanti,
          cheltuieli: urmCheltuieli,
        })
      );
    } catch {
      setAlertaStorage("Nu s-a putut salva starea în localStorage.");
    }
  };

  useEffect(() => {
    let activ = true;
    Promise.resolve().then(() => {
      if (!activ) return;
      try {
        const raw = window.localStorage.getItem(CHEIE_STORAGE_CHELTUIELI);
        const stare = deserializaStareCheltuieli(raw);
        setParticipanti(stare.participanti);
        setCheltuieli(stare.cheltuieli);
        if (stare.participanti.length > 0) {
          setPlatitorId(stare.participanti[0].id);
          setSelectatiIds(stare.participanti.map((p) => p.id));
        }
        if (stare.corupt) {
          setAlertaStorage(
            "Unele date salvate în localStorage erau corupte și au fost ignorate."
          );
        }
      } catch {
        setAlertaStorage(
          "Nu s-a putut accesa localStorage; modificările rămân în sesiunea curentă."
        );
      }
    });
    return () => {
      activ = false;
    };
  }, []);

  const handleAdaugaParticipant = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = adaugaParticipant(participanti, numeNou);
    if (!res.ok) {
      setEroareParticipant(res.error);
      return;
    }
    const nou = res.participanti[res.participanti.length - 1];
    const urmSelectati = [...selectatiIds, nou.id];
    setParticipanti(res.participanti);
    setNumeNou("");
    setEroareParticipant(null);
    if (!platitorId) {
      setPlatitorId(nou.id);
    }
    setSelectatiIds(urmSelectati);
    persistaInStorage(res.participanti, cheltuieli);
  };

  const toggleSelectat = (id: string) => {
    setSelectatiIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdaugaCheltuiala = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = adaugaCheltuiala(participanti, cheltuieli, {
      descriere,
      sumaText,
      platitorId,
      participantiIds: selectatiIds,
    });
    if (!res.ok) {
      setEroareCheltuiala(res.error);
      return;
    }
    setCheltuieli(res.cheltuieli);
    setDescriere("");
    setSumaText("");
    setEroareCheltuiala(null);
    persistaInStorage(participanti, res.cheltuieli);
  };

  const solduri = calculeazaSolduri(participanti, cheltuieli);
  const transferuri = calculeazaTransferuri(participanti, solduri);
  const numeById = new Map(participanti.map((p) => [p.id, p.nume]));

  return (
    <div className={styles.appShell}>
      {alertaStorage && (
        <div role="status" className={styles.alerta}>
          <span>{alertaStorage}</span>
          <button
            type="button"
            className={styles.ghostButton}
            onClick={() => setAlertaStorage(null)}
          >
            Închide
          </button>
        </div>
      )}

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>1. Colegi / Participanți</h2>
        <form className={styles.inlineForm} onSubmit={handleAdaugaParticipant}>
          <input
            type="text"
            className={styles.input}
            placeholder="Numele colegului (ex. Mara)"
            value={numeNou}
            onChange={(e) => setNumeNou(e.target.value)}
            maxLength={50}
          />
          <button type="submit" className={styles.primaryButton}>
            Adaugă coleg
          </button>
        </form>
        {eroareParticipant && (
          <p role="alert" className={styles.errorText}>
            {eroareParticipant}
          </p>
        )}
        {participanti.length === 0 ? (
          <p className={styles.muted}>Adaugă cel puțin doi colegi pentru a împărți cheltuieli.</p>
        ) : (
          <ul className={styles.chipList}>
            {participanti.map((p) => (
              <li key={p.id} className={styles.chip}>
                {p.nume}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>2. Adaugă cheltuială</h2>
        <form className={styles.stackForm} onSubmit={handleAdaugaCheltuiala}>
          <div className={styles.gridTwo}>
            <label className={styles.label}>
              Descriere
              <input
                type="text"
                className={styles.input}
                placeholder="Ex. Cumpărături săptămânale"
                value={descriere}
                onChange={(e) => setDescriere(e.target.value)}
                maxLength={120}
              />
            </label>

            <label className={styles.label}>
              Sumă (lei)
              <input
                type="text"
                className={styles.input}
                placeholder="Ex. 45,50"
                value={sumaText}
                onChange={(e) => setSumaText(e.target.value)}
              />
            </label>
          </div>

          <label className={styles.label}>
            A plătit
            <select
              className={styles.select}
              value={platitorId}
              onChange={(e) => setPlatitorId(e.target.value)}
            >
              <option value="">Alege plătitorul</option>
              {participanti.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nume}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.label}>
            <span>Împărțită între (bifează participanții incluși)</span>
            <div className={styles.checkboxRow}>
              {participanti.map((p) => (
                <label key={p.id} className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={selectatiIds.includes(p.id)}
                    onChange={() => toggleSelectat(p.id)}
                  />
                  <span>{p.nume}</span>
                </label>
              ))}
            </div>
          </div>

          {eroareCheltuiala && (
            <p role="alert" className={styles.errorText}>
              {eroareCheltuiala}
            </p>
          )}

          <div>
            <button type="submit" className={styles.primaryButton}>
              Salvează cheltuiala
            </button>
          </div>
        </form>
      </section>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>3. Solduri și decontare</h2>
        {participanti.length === 0 ? (
          <p className={styles.muted}>Nu există încă solduri de calculat.</p>
        ) : (
          <ul className={styles.list}>
            {participanti.map((p) => {
              const sold = solduri[p.id] ?? 0;
              return (
                <li key={p.id} className={styles.listRow}>
                  <span>{p.nume}</span>
                  <strong>{formateazaBaniInLei(sold)}</strong>
                </li>
              );
            })}
          </ul>
        )}

        <h3 className={styles.subTitle}>Transferuri recomandate</h3>
        {transferuri.length === 0 ? (
          <p className={styles.muted}>Toate soldurile sunt echilibrate (0,00 lei).</p>
        ) : (
          <ul className={styles.list}>
            {transferuri.map((t, idx) => (
              <li key={`${t.deLaId}-${t.catreId}-${idx}`} className={styles.listRow}>
                <span>
                  {t.deLaNume} → {t.catreNume}
                </span>
                <strong>{formateazaBaniInLei(t.sumaBani)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>4. Istoric cheltuieli ({cheltuieli.length})</h2>
        {cheltuieli.length === 0 ? (
          <p className={styles.muted}>Nicio cheltuială adăugată încă.</p>
        ) : (
          <ul className={styles.list}>
            {cheltuieli.map((ch) => (
              <li key={ch.id} className={styles.expenseItem}>
                <div className={styles.listRow}>
                  <strong>{ch.descriere}</strong>
                  <strong>{formateazaBaniInLei(ch.sumaBani)}</strong>
                </div>
                <p className={styles.muted}>
                  Plătit de {numeById.get(ch.platitorId) ?? ch.platitorId} · Pentru:{" "}
                  {ch.participantiIds
                    .map((id) => numeById.get(id) ?? id)
                    .join(", ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}