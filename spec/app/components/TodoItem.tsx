"use client";

import { useEffect, useState } from "react";
import {
  valideazaInputSarcina,
  type Prioritate,
  type Sarcina,
} from "../../lib/sarcini";
import styles from "../page.module.css";

interface TodoItemProps {
  sarcina: Sarcina;
  isDepasita: boolean;
  isEditing: boolean;
  isDeleting: boolean;
  onToggle: (id: string) => void;
  onStartEdit: (id: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: (
    id: string,
    patch: { titlu: string; prioritate: Prioritate; termen: string | null }
  ) => { ok: boolean; error?: string };
  onStartDelete: (id: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (id: string) => void;
}

const PRIORITATI: Prioritate[] = ["mică", "medie", "mare"];

export function TodoItem({
  sarcina,
  isDepasita,
  isEditing,
  isDeleting,
  onToggle,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onStartDelete,
  onCancelDelete,
  onConfirmDelete,
}: TodoItemProps) {
  const [titluDraft, setTitluDraft] = useState(sarcina.titlu);
  const [prioritateDraft, setPrioritateDraft] = useState<Prioritate>(
    sarcina.prioritate
  );
  const [termenDraft, setTermenDraft] = useState<string>(sarcina.termen ?? "");
  const [eroareEditare, setEroareEditare] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing) {
      setTitluDraft(sarcina.titlu);
      setPrioritateDraft(sarcina.prioritate);
      setTermenDraft(sarcina.termen ?? "");
      setEroareEditare(null);
    }
  }, [isEditing, sarcina.id, sarcina.titlu, sarcina.prioritate, sarcina.termen]);

  const handleSubmitEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validare = valideazaInputSarcina({
      titlu: titluDraft,
      prioritate: prioritateDraft,
      termen: termenDraft.trim() === "" ? null : termenDraft.trim(),
    });

    if (!validare.valid) {
      setEroareEditare(
        validare.errors.titlu ??
          validare.errors.prioritate ??
          validare.errors.termen ??
          "Datele introduse sunt invalide."
      );
      return;
    }

    const rezultat = onSaveEdit(sarcina.id, validare.data);
    if (!rezultat.ok) {
      setEroareEditare(rezultat.error ?? "Nu s-a putut salva modificarea.");
      return;
    }

    setEroareEditare(null);
  };

  const itemClassName = [
    styles.item,
    sarcina.completed ? styles.itemCompleted : "",
    isDepasita ? styles.itemOverdue : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className={itemClassName}>
      <div className={styles.itemMainRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          aria-label={`Marchează „${sarcina.titlu}” ca finalizată`}
          checked={sarcina.completed}
          onChange={() => onToggle(sarcina.id)}
        />

        <div className={styles.itemContent}>
          <div className={styles.itemTitleRow}>
            <span className={styles.itemTitle}>{sarcina.titlu}</span>
            {isDepasita && (
              <span className={styles.overdueBadge}>! Depășită</span>
            )}
          </div>

          <div className={styles.itemMeta}>
            <span>Prioritate: {sarcina.prioritate}</span>
            <span>
              Termen: {sarcina.termen ? sarcina.termen : "fără termen"}
            </span>
          </div>
        </div>

        <div className={styles.itemActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => onStartEdit(sarcina.id)}
          >
            Editează
          </button>
          <button
            type="button"
            className={styles.dangerButton}
            onClick={() => onStartDelete(sarcina.id)}
          >
            Șterge
          </button>
        </div>
      </div>

      {isEditing && (
        <form className={styles.inlineEditor} onSubmit={handleSubmitEdit} noValidate>
          <div className={styles.inlineGrid}>
            <label className={styles.fieldLabel}>
              Titlu
              <input
                type="text"
                className={styles.input}
                value={titluDraft}
                onChange={(e) => setTitluDraft(e.target.value)}
                maxLength={125}
              />
            </label>

            <label className={styles.fieldLabel}>
              Prioritate
              <select
                className={styles.select}
                value={prioritateDraft}
                onChange={(e) =>
                  setPrioritateDraft(e.target.value as Prioritate)
                }
              >
                {PRIORITATI.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.fieldLabel}>
              Termen limită
              <div className={styles.dateGroup}>
                <input
                  type="date"
                  className={styles.input}
                  value={termenDraft}
                  onChange={(e) => setTermenDraft(e.target.value)}
                />
                {termenDraft !== "" && (
                  <button
                    type="button"
                    className={styles.ghostButton}
                    onClick={() => setTermenDraft("")}
                  >
                    Șterge termen
                  </button>
                )}
              </div>
            </label>
          </div>

          {eroareEditare && (
            <p role="alert" className={styles.errorText}>
              {eroareEditare}
            </p>
          )}

          <div className={styles.inlineActions}>
            <button type="submit" className={styles.primaryButton}>
              Salvează
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onCancelEdit}
            >
              Anulează
            </button>
          </div>
        </form>
      )}

      {isDeleting && (
        <div className={styles.inlineDeleteConfirm}>
          <p className={styles.deletePrompt}>
            Sigur vrei să ștergi sarcina „{sarcina.titlu}”?
          </p>
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.dangerButton}
              onClick={() => onConfirmDelete(sarcina.id)}
            >
              Confirmă ștergerea
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onCancelDelete}
            >
              Anulează
            </button>
          </div>
        </div>
      )}
    </li>
  );
}