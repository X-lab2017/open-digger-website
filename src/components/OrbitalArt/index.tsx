import clsx from 'clsx';
import styles from './styles.module.css';

export default function OrbitalArt({ className }: { className?: string }) {
  return (
    <div className={clsx(styles.orbital, className)} aria-hidden="true">
      <i className={styles.orbitOne} />
      <i className={styles.orbitTwo} />
      <i className={styles.orbitThree} />
      <i className={styles.core} />
      <i className={styles.nodeGreen} />
      <i className={styles.nodeBlue} />
      <i className={styles.nodeGold} />
    </div>
  );
}
