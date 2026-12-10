import React, { type CSSProperties, type ReactNode, useState } from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {
  codePlatforms, getHuggingFaceCounts, platformLogoPaths, readEvents, readPackages, registryMetrics, useSnapshot,
  type CodePlatform, type EventsSnapshot, type Registry, type RegistryMetric, type SupplyTotals,
} from './data';
import { getCopy, type Copy } from './copy';
import OrbitalArt from '../OrbitalArt';
import styles from './styles.module.css';

const platformColors: Record<CodePlatform, string> = {
  GitHub: '#60E4CC', Gitee: '#9585FF', GitLab: '#FFA977', AtomGit: '#66AFFF',
};

const registryNames: Record<string, string> = {
  npm: 'npm', go: 'Go', pypi: 'PyPI', nuget: 'NuGet', maven: 'Maven Central',
  cargo: 'crates.io', rubygems: 'RubyGems',
};

const supplyRegistryDisplayCount = 87;
const englishUnits = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']] as const;

function getFormatters(locale: string) {
  const number = new Intl.NumberFormat(locale);
  const precision = { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: true };
  const decimal = new Intl.NumberFormat(locale, precision);
  const chinese = new Intl.NumberFormat(locale, { ...precision, notation: 'compact' });
  const short = (value: number) => {
    if (locale === 'zh-CN') return chinese.format(value);
    const [scale, unit] = englishUnits.find(([scale]) => value >= scale) ?? [1, ''];
    return decimal.format(value / scale) + unit;
  };
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 });
  return { number, short, date, percent };
}

type Formatters = ReturnType<typeof getFormatters>;

function timeLabel(value: string | null | undefined, format: Formatters) {
  return value && Number.isFinite(Date.parse(value)) ? format.date.format(new Date(value)) + ' UTC' : '—';
}

function NumberValue({ value, format, compact = false }: {
  value: number | null | undefined;
  format: Formatters;
  compact?: boolean;
}) {
  if (value == null) return <>—</>;
  const exact = format.number.format(value);
  return compact ? <span title={exact} aria-label={exact}>{format.short(value)}</span> : <>{exact}</>;
}

function SnapshotMeta({ updated, busy, failed, copy, format }: {
  updated?: string;
  busy: boolean;
  failed: boolean;
  copy: Copy;
  format: Formatters;
}) {
  const old = updated && Date.now() - Date.parse(updated) > 2 * 60 * 60 * 1000;
  const label = failed ? (updated ? copy.retained : copy.unavailable) :
    updated ? (old ? copy.delayed : copy.updated) : copy.retrying;
  return (
    <div className={styles.snapshot} data-state={failed || old ? 'warning' : updated ? 'ready' : 'loading'}>
      <span className={styles.snapshotState} role="status">
        <span className={styles.indicator} aria-hidden="true" />{label}
      </span>
      {updated && (
        <time dateTime={updated} title={copy.updated}>
          {timeLabel(updated, format)}
        </time>
      )}
      {!updated && busy && <span className={styles.loadingRule} aria-hidden="true" />}
    </div>
  );
}

function PanelHeading({ id, title, icon, meta }: {
  id: string;
  title: string;
  icon: ReactNode;
  meta: ReactNode;
}) {
  return (
    <div className={styles.panelHeading}>
      <div className={styles.panelTitle}>
        <span className={styles.panelIcon} aria-hidden="true">{icon}</span>
        <h2 id={id}>{title}</h2>
      </div>
      {meta}
    </div>
  );
}

function EmptyState({ failed, copy, retry }: { failed: boolean; copy: Copy; retry: () => void }) {
  return (
    <div className={styles.empty}>
      <p>{failed ? copy.unavailable : copy.retrying}</p>
      {failed && <button type="button" onClick={retry}>{copy.tryAgain}</button>}
    </div>
  );
}

function Stat({ label, value, format, compact = false }: {
  label: string;
  value: number | null | undefined;
  format: Formatters;
  compact?: boolean;
}) {
  return (
    <div className={styles.stat}>
      <dt>{label}</dt>
      <dd><NumberValue value={value} format={format} compact={compact} /></dd>
    </div>
  );
}

function Events({ data, copy, format, oss }: {
  data: EventsSnapshot;
  copy: Copy;
  format: Formatters;
  oss: string;
}) {
  const platforms = codePlatforms.map((name) => [name, data.events_by_platform[name]] as const)
    .sort((a, b) => b[1] - a[1]);
  const total = data.events_count;
  let end = 0;
  const slices = total
    ? platforms.map(([name, count]) => {
      const start = end;
      end += 100 * count / total;
      return `${platformColors[name]} ${start}% ${end}%`;
    })
    : [];

  return (
    <>
      <div className={styles.headlineNumber}>
        <span className={styles.measure}>{copy.eventsTotal}</span>
        <strong><NumberValue value={data.events_count} format={format} compact /></strong>
      </div>

      <div className={styles.eventChart}>
        <div
          className={styles.donut}
          style={slices.length ? { background: `conic-gradient(${slices.join(',')})` } : undefined}
          aria-hidden="true"
        >
          <div><span>{copy.platformShare}</span></div>
        </div>
        <ul className={styles.platformList} aria-label={copy.platformShare}>
          {platforms.map(([name, count]) => {
            const share = total ? count / total : 0;
            return (
              <li key={name}>
                <span className={styles.platformName}>
                  <i style={{ background: platformColors[name] }} aria-hidden="true" />
                  <img className={styles.platformLogo} src={new URL(platformLogoPaths[name], oss).href}
                       width={18} height={18} alt="" decoding="async" />
                  {name}
                </span>
                <span className={styles.platformCount}>{format.number.format(count)}</span>
                <span className={styles.share}>{share > 0 && share < 0.0001 ? '<0.01%' : format.percent.format(share)}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <dl className={styles.eventStats}>
        <Stat label={copy.users} value={data.users_count} format={format} />
        <Stat label={copy.issues} value={data.analyzed_issues_count} format={format} />
        <Stat label={copy.pulls} value={data.analyzed_pull_requests_count} format={format} />
        <Stat label={copy.labels} value={data.labels_count} format={format} />
        <Stat label={copy.coveredRepos} value={data.labeled_repositories_count} format={format} />
      </dl>
    </>
  );
}

function Supply({ registries, totals, copy, format }: {
  registries: Registry[];
  totals?: SupplyTotals;
  copy: Copy;
  format: Formatters;
}) {
  const [metric, setMetric] = useState<RegistryMetric>('packages_count');
  const labels: Record<RegistryMetric, string> = {
    packages_count: copy.packages,
    versions_count: copy.versions,
    dependencies_count: copy.dependencies,
  };
  const rows = [...registries].sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1));
  const max = rows[0]?.[metric] ?? 0;

  if (!registries.length) return <p className={styles.empty}>{copy.noRegistry}</p>;
  return (
    <>
      <dl className={styles.supplyTotals}>
        <Stat label={copy.totalRegistries} value={supplyRegistryDisplayCount} format={format} />
        {registryMetrics.map((key) => (
          <Stat key={key} label={labels[key]} value={totals?.[key]} format={format} compact />
        ))}
      </dl>

      <div className={styles.compareHeader}>
        <h3>{copy.featuredRegistries}<span>{format.number.format(registries.length)}</span></h3>
        <div className={styles.segmented} role="group" aria-label={copy.metricSelector}>
          {registryMetrics.map((key) => (
            <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}>
              {labels[key]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.registryListHeader} aria-hidden="true">
        <span>{labels[metric]}</span><span>{copy.published}</span>
      </div>
      <ul className={styles.registryList} aria-label={copy.metricSelector + ' · ' + labels[metric]}>
        {rows.map((row) => {
          const ratio = max ? (row[metric] ?? 0) / max : 0;
          return (
            <li key={row.registry}>
              <span className={styles.registryName} title={row.registry}>{registryNames[row.ecosystem] ?? row.ecosystem}</span>
              <span className={styles.barTrack} aria-hidden="true">
                <span style={{ '--bar-width': `${100 * ratio}%` } as CSSProperties} />
              </span>
              <span className={styles.registryCount}><NumberValue value={row[metric]} format={format} /></span>
              <time dateTime={row.latest_version_published_utc ?? undefined} title={copy.published}>
                {timeLabel(row.latest_version_published_utc, format)}
              </time>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function HuggingFace({ registry, displayModelCount, copy, format }: {
  registry: Registry;
  displayModelCount?: number | null;
  copy: Copy;
  format: Formatters;
}) {
  const counts = getHuggingFaceCounts(registry, displayModelCount);
  const collected = displayModelCount == null;

  return (
    <>
      <div className={styles.modelContent}>
        <div className={styles.headlineNumber}>
          <span className={styles.measure}>{collected ? copy.models : copy.displayModels}</span>
          <strong><NumberValue value={counts.packages_count} format={format} compact /></strong>
        </div>
        <dl className={styles.modelStats}>
          <Stat label={copy.modelVersions} value={counts.versions_count} format={format} compact />
          <Stat label={copy.modelDerivations} value={counts.dependencies_count} format={format} compact />
        </dl>
        <dl className={styles.modelTimes}>
          <div><dt>{copy.published}</dt><dd>{timeLabel(registry.latest_version_published_utc, format)}</dd></div>
          <div><dt>{copy.ingested}</dt><dd>{timeLabel(registry.last_version_recorded_utc, format)}</dd></div>
        </dl>
      </div>
      {collected && (
        <p className={styles.caption}>
          {registry.packages_count_source === 'registry_counter' && <>{copy.liveCounter}{' '}</>}
          {registry.counts_as_of_utc && <>{copy.countsAsOf} {timeLabel(registry.counts_as_of_utc, format)}</>}
        </p>
      )}
    </>
  );
}

export default function DataStatusPage() {
  const { siteConfig, i18n } = useDocusaurusContext();
  const { collectAnchor } = useBrokenLinks();
  ['code-platforms', 'supply-chain', 'hugging-face'].forEach(collectAnchor);
  const copy = getCopy(i18n.currentLocale);
  const format = getFormatters(copy.locale);
  const oss = siteConfig.customFields.ossBaseUrl as string;
  const huggingFaceDisplayModelCount = siteConfig.customFields.huggingFaceDisplayModelCount as number | null | undefined;
  const eventsUrl = new URL('status/events.json', oss).href;
  const packagesUrl = new URL('status/packages.json', oss).href;
  const [refresh, setRefresh] = useState(0);
  const refreshData = () => setRefresh((previous) => previous + 1);
  const events = useSnapshot(eventsUrl, readEvents, refresh);
  const packages = useSnapshot(packagesUrl, readPackages, refresh);
  const busy = events.busy || packages.busy;
  const supply = packages.data?.registries.filter((row) => row.ecosystem !== 'huggingface') ?? [];
  const huggingFace = packages.data?.registries.find((row) => row.ecosystem === 'huggingface');
  const eventsMeta = <SnapshotMeta updated={events.data?.updated_at_utc} busy={events.busy} failed={events.failed} copy={copy} format={format} />;
  const packagesMeta = <SnapshotMeta updated={packages.data?.updated_at_utc} busy={packages.busy} failed={packages.failed} copy={copy} format={format} />;

  return (
    <Layout title={copy.title} description={copy.description} wrapperClassName={styles.shell}>
      <div className={styles.dashboard}>
        <div className={styles.wrap}>
          <header className={styles.hero}>
            <div className={styles.heroText}>
              <div className={styles.brand}><span aria-hidden="true" />OpenDigger</div>
              <h1>{copy.title}</h1>
              <p>{copy.description}</p>
              <div className={styles.cadence}>{copy.cadence}</div>
            </div>
            <OrbitalArt className={styles.orbital} />
          </header>

          <div className={styles.toolbar}>
            <nav aria-label={copy.navigation} className={styles.sectionNav}>
              <a href="#code-platforms"><i />{copy.events}</a>
              <a href="#supply-chain"><i />{copy.supply}</a>
              <a href="#hugging-face"><i />{copy.huggingFace}</a>
            </nav>
            <button type="button" className={styles.refresh} onClick={refreshData} disabled={busy}
                    aria-label={busy ? copy.refreshing : copy.refresh}>
              <span aria-hidden="true" className={busy ? styles.rotating : undefined}>↻</span>{copy.refresh}
            </button>
          </div>

          <div className={styles.panels}>
            <section className={styles.panel} id="code-platforms" aria-labelledby="code-platforms-title">
              <PanelHeading id="code-platforms-title" title={copy.events} icon="〉_" meta={eventsMeta} />
              {events.data ? <Events data={events.data} copy={copy} format={format} oss={oss} /> :
                <EmptyState failed={events.failed} copy={copy} retry={refreshData} />}
            </section>
            <section className={`${styles.panel} ${styles.supplyPanel}`} id="supply-chain" aria-labelledby="supply-chain-title">
              <PanelHeading id="supply-chain-title" title={copy.supply} icon="◇" meta={packagesMeta} />
              {packages.data ? <Supply registries={supply} totals={packages.data.totals} copy={copy} format={format} /> :
                <EmptyState failed={packages.failed} copy={copy} retry={refreshData} />}
            </section>
            <section className={`${styles.panel} ${styles.modelsPanel}`} id="hugging-face" aria-labelledby="hugging-face-title">
              <PanelHeading id="hugging-face-title" title={copy.huggingFace} meta={packagesMeta} icon={
                <img className={styles.huggingFaceLogo} src={new URL(platformLogoPaths.HuggingFace, oss).href}
                     width={25} height={25} alt="" decoding="async" />
              } />
              {huggingFace ? <HuggingFace registry={huggingFace} displayModelCount={huggingFaceDisplayModelCount} copy={copy} format={format} /> :
                packages.data ? <p className={styles.empty}>{copy.noRegistry}</p> :
                  <EmptyState failed={packages.failed} copy={copy} retry={refreshData} />}
            </section>
          </div>

        </div>
      </div>
    </Layout>
  );
}
