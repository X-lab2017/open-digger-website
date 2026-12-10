import { useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import HomepageFeatures from '../components/HomepageFeatures';
import { getHomeCopy, type HomeCopy } from '../components/HomepageFeatures/content';
import OrbitalArt from '../components/OrbitalArt';
import { getHuggingFaceCounts, platformLogoPaths, readEvents, readPackages, totalFor, useSnapshot } from '../components/DataStatus/data';
import styles from './index.module.css';

function HomepageHeader({ copy }: { copy: HomeCopy }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioSrc = useBaseUrl('/audio/intro_en.mp3');
  const [playing, setPlaying] = useState(false);

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
    } catch {
      setPlaying(false);
    }
  }

  return (
    <header className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.brand}><span aria-hidden="true" />OpenDigger</p>
        <h1>{copy.title}</h1>
        <p className={styles.intro}>{copy.intro}</p>
        <div className={styles.actions}>
          <Link className={styles.primary} to="/data-status/">{copy.dataStatus}<span aria-hidden="true">↗</span></Link>
          <Link className={styles.secondary} to="/docs/user-docs/intro">{copy.documentation}<span aria-hidden="true">→</span></Link>
        </div>
        <button type="button" className={styles.audio} onClick={toggleAudio}>
          <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>{playing ? copy.pause : copy.play}
        </button>
        <audio ref={audioRef} src={audioSrc} preload="none" onPlay={() => setPlaying(true)}
               onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      </div>
      <OrbitalArt className={styles.art} />
    </header>
  );
}

function Overview({ copy, locale, source, huggingFaceDisplayModelCount }: {
  copy: HomeCopy;
  locale: string;
  source: string;
  huggingFaceDisplayModelCount?: number | null;
}) {
  const events = useSnapshot(new URL('status/events.json', source).href, readEvents, 0);
  const packages = useSnapshot(new URL('status/packages.json', source).href, readPackages, 0);
  const registries = packages.data?.registries ?? [];
  const supply = totalFor(registries.filter((row) => row.ecosystem !== 'huggingface'), 'packages_count');
  const huggingFace = registries.find((row) => row.ecosystem === 'huggingface');
  const models = huggingFace && getHuggingFaceCounts(huggingFace, huggingFaceDisplayModelCount).packages_count;
  const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 2 });
  const exact = new Intl.NumberFormat(locale);
  const entries = [
    { id: 'code-platforms', label: copy.events, value: events.data?.events_count, busy: events.busy },
    { id: 'supply-chain', label: copy.packages, value: supply, busy: packages.busy },
    {
      id: 'hugging-face',
      label: copy.models,
      value: models,
      busy: packages.busy,
      logo: new URL(platformLogoPaths.HuggingFace, source).href,
    },
  ];

  return (
    <section className={styles.overview} aria-labelledby="home-data-overview">
      <h2 id="home-data-overview">{copy.overview}</h2>
      <div className={styles.metrics}>
        {entries.map(({ id, label, value, busy, logo }) => (
          <Link key={id} className={styles.metric} to={`/data-status/#${id}`}>
            <span className={styles.metricLabel}>
              {logo ? <img className={styles.metricLogo} src={logo} width={17} height={17} alt="" decoding="async" /> :
                <i aria-hidden="true" />}
              {label}
            </span>
            <strong title={value == null ? undefined : exact.format(value)}
                    aria-label={value == null ? (busy ? copy.loading : copy.unavailable) : exact.format(value)}>
              {value == null ? '—' : compact.format(value)}
            </strong>
            <span className={styles.metricArrow} aria-hidden="true">↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { siteConfig, i18n } = useDocusaurusContext();
  const copy = getHomeCopy(i18n.currentLocale);
  const locale = i18n.currentLocale === 'en' ? 'en-GB' : 'zh-CN';

  return (
    <Layout title={copy.title} description={copy.intro}>
      <main className={styles.home}>
        <div className={styles.wrap}>
          <HomepageHeader copy={copy} />
          <Overview
            copy={copy}
            locale={locale}
            source={siteConfig.customFields.ossBaseUrl as string}
            huggingFaceDisplayModelCount={siteConfig.customFields.huggingFaceDisplayModelCount as number | null | undefined}
          />
          <HomepageFeatures copy={copy} />
        </div>
      </main>
    </Layout>
  );
}
