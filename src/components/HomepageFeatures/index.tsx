import Link from '@docusaurus/Link';
import type { HomeCopy } from './content';
import styles from './styles.module.css';

const resourceLinks = [
  { to: '/docs/user-docs/metrics/metrics-usage-guide', copy: 'metrics', symbol: '∑' },
  { to: '/docs/user-docs/metrics/playground', copy: 'playground', symbol: '〉_' },
  { to: '/docs/user-docs/label-data', copy: 'labels', symbol: '#' },
] as const;

const applications = [
  { name: 'OpenShare', to: 'https://open-share.com/', copy: 'openShare', mark: 'OS' },
  { name: 'HyperCRX', to: 'https://github.com/hypertrons/hypertrons-crx', copy: 'hyperCrx', mark: 'HX' },
  { name: 'OpenGalaxy', to: 'https://open-galaxy.x-lab.info/', copy: 'openGalaxy', mark: 'OG' },
] as const;

export default function HomepageFeatures({ copy }: { copy: HomeCopy }) {
  return (
    <>
      <section className={styles.section} aria-labelledby="home-resources">
        <h2 id="home-resources">{copy.resources}</h2>
        <div className={styles.cards}>
          {resourceLinks.map(({ to, copy: key, symbol }) => (
            <Link key={key} className={styles.card} to={to}>
              <span className={styles.mark} aria-hidden="true">{symbol}</span>
              <div className={styles.resourceText}>
                <h3>{copy[key][0]}</h3>
                <p>{copy[key][1]}</p>
              </div>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="home-applications">
        <h2 id="home-applications">{copy.applications}</h2>
        <div className={styles.cards}>
          {applications.map(({ name, to, copy: key, mark }) => (
            <Link key={key} className={styles.card} href={to}>
              <span className={styles.mark} aria-hidden="true">{mark}</span>
              <div className={styles.resourceText}>
                <h3>{name}</h3>
                <p>{copy[key]}</p>
              </div>
              <span className={styles.arrow} aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
