import { TodoApp } from "./components/TodoApp";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Lista mea de sarcini</h1>
        <p className={styles.subtitle}>
          Organizează-ți sarcinile după termen limită, prioritate și stare.
        </p>
      </header>
      <TodoApp />
    </main>
  );
}