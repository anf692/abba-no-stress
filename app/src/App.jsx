/**
 * App.jsx — Racine des écrans.
 * Phase 1 : page de contrôle temporaire qui vérifie que les polices et les variables
 * de design sont bien chargées. En phase 3, ce fichier ne fera plus que déclarer
 * les routes (React Router), et ces textes passeront par t('cle').
 */
import styles from './App.module.css'

/**
 * Affiche la page de contrôle de l'installation.
 * @returns {JSX.Element}
 */
export default function App() {
  return (
    <main className={`container ${styles.page}`}>
      <p className={styles.eyebrow}>Phase 1 · Installation</p>
      <h1 className={styles.title}>
        Abba No Stress<span className={styles.dot}>.</span>
      </h1>
      <div className={`glass ${styles.card}`}>
        <p>Le projet est prêt : polices, variables de design et styles globaux sont chargés.</p>
      </div>
    </main>
  )
}
