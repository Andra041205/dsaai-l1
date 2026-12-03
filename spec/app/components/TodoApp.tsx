"use client";

import { useEffect, useMemo, useState } from "react";
import {
  adaugaSarcina,
  citesteSarciniDinStorage,
  comutaFinalizareSarcina,
  editeazaSarcina,
  filtreazaSarcini,
  getLocalTodayYmd,
  isSarcinaDepasita,
  msPanaLaMiezulNoptiiLocal,
  numaraSarciniPeFiltre,
  salveazaSarciniInStorage,
  stergeSarcina,
  valideazaInputSarcina,
  type FiltruSarcina,
  type Prioritate,
  type Sarcina,
} from "../../lib/sarcini";
import styles from "../page.module.css";
import { TodoItem } from "./TodoItem";

const PRIORITATI: Prioritate[] = ["mică", "medie", "mare"];

const FILTRE: { id: FiltruSarcina; eticheta: string }[] = [
  { id: "toate", eticheta: "Toate" },
  { id: "active", eticheta: "Active" },
  { id: "finalizate", eticheta: "Finalizate" },
  { id: "depasite", eticheta: "Depășite" },
];

export function TodoApp() {
  const [sarcini, setSarcini] = useState<Sarcina[]>([]);
  const [todayYmd, setTodayYmd] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [filtru, setFiltru] = useState<FiltruSarcina>("toate");

  const [titluNou, setTitluNou] = useState("");
  const [prioritateNoua, setPrioritateNoua] = useState<Prioritate>("medie");
  const [termenNou, setTermenNou] = useState("");
  const [eroareFormular, setEroareFormular] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [alerteStorage, setAlerteStorage] = useState<string[]>([]);

  const adaugaAlertaStorage = (mesaj: string) => {
    setAlerteStorage((prev) => (prev.includes(mesaj) ? prev : [...prev, mesaj]));
  };

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) return;

      const azi = getLocalTodayYmd();
      setTodayYmd(azi);

      const storageRef =
        typeof window !== "undefined" ? window.localStorage : null;
      const citit = citesteSarciniDinStorage(storageRef);
      setSarcini(citit.sarcini);

      const mesaje: string[] = [];
      if (citit.storageIndisponibil) {
        mesaje.push(
          "Stocarea locală (localStorage) nu este disponibilă; modificările rămân doar în sesiunea curentă."
        );
      }
      if (citit.eroareRadacina) {
        mesaje.push(
          "Datele salvate în localStorage aveau un format invalid și au fost resetate în siguranță."
        );
      } else if (citit.corupteIgnorate > 0) {
        mesaje.push(
          `${citit.corupteIgnorate} înregistrări corupte din localStorage au fost ignorate.`
        );
      }
      if (mesaje.length > 0) {
        setAlerteStorage(mesaje);
      }

      setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const sincronizeazaZiua = () => {
      const aziCurent = getLocalTodayYmd();
      setTodayYmd((prev) => (prev === aziCurent ? prev : aziCurent));

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      const delay = Math.max(50, msPanaLaMiezulNoptiiLocal());
      timeoutId = setTimeout(sincronizeazaZiua, delay);
    };

    sincronizeazaZiua();

    const handleVisibilityOrFocus = () => {
      if (
        typeof document === "undefined" ||
        document.visibilityState === "visible"
      ) {
        const aziCurent = getLocalTodayYmd();
        setTodayYmd((prev) => (prev === aziCurent ? prev : aziCurent));
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, []);

  const persistaLista = (urmatoarele: Sarcina[]) => {
    const storageRef =
      typeof window !== "undefined" ? window.localStorage : null;
    const rezultat = salveazaSarciniInStorage(storageRef, urmatoarele);
    if (!rezultat.ok) {
      adaugaAlertaStorage(
        "Nu s-au putut salva modificările în localStorage (spațiu insuficient sau acces restricționat)."
      );
    }
  };

  const handleAdaugaSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validare = valideazaInputSarcina({
      titlu: titluNou,
      prioritate: prioritateNoua,
      termen: termenNou.trim() === "" ? null : termenNou.trim(),
    });

    if (!validare.valid) {
      setEroareFormular(
        validare.errors.titlu ??
          validare.errors.prioritate ??
          validare.errors.termen ??
          "Datele introduse nu sunt valide."
      );
      return;
    }

    const rezultat = adaugaSarcina(sarcini, {
      titlu: validare.data.titlu,
      prioritate: validare.data.prioritate,
      termen: validare.data.termen,
    });

    if (!rezultat.ok) {
      setEroareFormular(rezultat.error);
      return;
    }

    setSarcini(rezultat.sarcini);
    persistaLista(rezultat.sarcini);
    setTitluNou("");
    setPrioritateNoua("medie");
    setTermenNou("");
    setEroareFormular(null);
  };

  const handleToggle = (id: string) => {
    const actualizate = comutaFinalizareSarcina(sarcini, id);
    setSarcini(actualizate);
    persistaLista(actualizate);
    if (editingId === id) setEditingId(null);
    if (deletingId === id) setDeletingId(null);
  };

  const handleStartEdit = (id: string) => {
    setDeletingId(null);
    setEditingId(id);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (
    id: string,
    patch: { titlu: string; prioritate: Prioritate; termen: string | null }
  ): { ok: boolean; error?: string } => {
    const rezultat = editeazaSarcina(sarcini, id, patch);
    if (!rezultat.ok) {
      return { ok: false, error: rezultat.error };
    }
    setSarcini(rezultat.sarcini);
    persistaLista(rezultat.sarcini);
    setEditingId(null);
    return { ok: true };
  };

  const handleStartDelete = (id: string) => {
    setEditingId(null);
    setDeletingId(id);
  };

  const handleCancelDelete = () => {
    setDeletingId(null);
  };

  const handleConfirmDelete = (id: string) => {
    const actualizate = stergeSarcina(sarcini, id);
    setSarcini(actualizate);
    persistaLista(actualizate);
    if (deletingId === id) setDeletingId(null);
    if (editingId === id) setEditingId(null);
  };

  const dataReferinta = todayYmd ?? getLocalTodayYmd();

  const contoare = useMemo(
    () => numaraSarciniPeFiltre(sarcini, dataReferinta),
    [sarcini, dataReferinta]
  );

  const sarciniVizibile = useMemo(
    () => filtreazaSarcini(sarcini, filtru, dataReferinta),
    [sarcini, filtru, dataReferinta]
  );

  const mesajGol = useMemo(() => {
    if (sarcini.length === 0) {
      return "Nu ai încă nicio sarcină. Adaugă prima sarcină folosind formularul de mai sus.";
    }
    switch (filtru) {
      case "active":
        return "Nu există sarcini active în acest moment.";
      case "finalizate":
        return "Nu există sarcini finalizate încă.";
      case "depasite":
        return "Nu există sarcini depășite.";
      default:
        return "Nu există sarcini de afișat.";
    }
  }, [sarcini.length, filtru]);

  return (
    <section className={styles.appShell} aria-label="Manager sarcini">
      {alerteStorage.length > 0 && (
        <div className={styles.warningBanner} role="status">
          <div className={styles.warningList}>
            {alerteStorage.map((mesaj, idx) => (
              <p key={idx} className={styles.warningText}>
                {mesaj}
              </p>
            ))}
          </div>
          <button
            type="button"
            className={styles.ghostButton}
            onClick={() => setAlerteStorage([])}
            aria-label="Închide avertizarea"
          >
            Închide
          </button>
        </div>
      )}

      <form className={styles.createForm} onSubmit={handleAdaugaSubmit} noValidate>
        <div className={styles.formGrid}>
          <label className={styles.fieldLabel}>
            Titlu sarcină
            <input
              type="text"
              className={styles.input}
              placeholder="Ex: Pregătește prezentarea DSAAI"
              value={titluNou}
              onChange={(e) => setTitluNou(e.target.value)}
            />
          </label>

          <label className={styles.fieldLabel}>
            Prioritate
            <select
              className={styles.select}
              value={prioritateNoua}
              onChange={(e) => setPrioritateNoua(e.target.value as Prioritate)}
            >
              {PRIORITATI.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.fieldLabel}>
            Termen limită (opțional)
            <input
              type="date"
              className={styles.input}
              value={termenNou}
              onChange={(e) => setTermenNou(e.target.value)}
            />
          </label>
        </div>

        {eroareFormular && (
          <p role="alert" className={styles.errorText}>
            {eroareFormular}
          </p>
        )}

        <div className={styles.formFooter}>
          <button type="submit" className={styles.primaryButton}>
            Adaugă sarcină
          </button>
        </div>
      </form>

      <div
        className={styles.filterBar}
        role="group"
        aria-label="Filtre sarcini"
      >
        {FILTRE.map((f) => {
          const isActive = filtru === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={isActive}
              className={`${styles.filterButton} ${
                isActive ? styles.filterButtonActive : ""
              }`}
              onClick={() => setFiltru(f.id)}
            >
              <span>{f.eticheta}</span>
              <span className={styles.filterCount}>{contoare[f.id]}</span>
            </button>
          );
        })}
      </div>

      {hydrated && sarciniVizibile.length === 0 ? (
        <p className={styles.emptyState}>{mesajGol}</p>
      ) : (
        <ul className={styles.todoList}>
          {sarciniVizibile.map((sarcina) => (
            <TodoItem
              key={sarcina.id}
              sarcina={sarcina}
              isDepasita={
                hydrated && todayYmd !== null
                  ? isSarcinaDepasita(sarcina, todayYmd)
                  : false
              }
              isEditing={editingId === sarcina.id}
              isDeleting={deletingId === sarcina.id}
              onToggle={handleToggle}
              onStartEdit={handleStartEdit}
              onCancelEdit={handleCancelEdit}
              onSaveEdit={handleSaveEdit}
              onStartDelete={handleStartDelete}
              onCancelDelete={handleCancelDelete}
              onConfirmDelete={handleConfirmDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}