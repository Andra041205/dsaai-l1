import { CheltuieliApp } from "./components/CheltuieliApp";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Împărțirea cheltuielilor</h1>
        <p className={styles.subtitle}>
          Calculează soldurile și transferurile minime în bani întregi pentru colegi.
        </p>
      </header>
      <CheltuieliApp />
    </main>
  );
}