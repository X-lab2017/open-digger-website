import { useEffect, useState } from 'react';

export const registryMetrics = ['packages_count', 'versions_count', 'dependencies_count'] as const;
export type RegistryMetric = typeof registryMetrics[number];
type RegistryCounts = Record<RegistryMetric, number | null>;
export type SupplyTotals = Record<RegistryMetric, number> & { counts_as_of_utc: string };

export type Registry = RegistryCounts & {
  registry: string;
  ecosystem: string;
  counts_as_of_utc: string | null;
  last_version_recorded_utc: string | null;
  latest_version_published_utc: string | null;
  packages_count_source?: string;
};

export const codePlatforms = ['GitHub', 'Gitee', 'GitLab', 'AtomGit'] as const;
export type CodePlatform = typeof codePlatforms[number];

export const platformLogoPaths: Record<CodePlatform | 'HuggingFace', string> = {
  GitHub: 'logos/github.png',
  Gitee: 'logos/gitee.png',
  GitLab: 'logos/gitlab.png',
  AtomGit: 'logos/atomgit.png',
  HuggingFace: 'logos/huggingface.png',
};

export type EventsSnapshot = {
  updated_at_utc: string;
  events_count: number;
  events_by_platform: Record<CodePlatform, number>;
  analyzed_issues_count: number;
  analyzed_pull_requests_count: number;
  labels_count: number;
  labeled_repositories_count: number;
  users_count: number;
};

export type PackagesSnapshot = {
  updated_at_utc: string;
  registries: Registry[];
  totals?: SupplyTotals;
};

const eventMetrics = [
  'events_count',
  'analyzed_issues_count',
  'analyzed_pull_requests_count',
  'labels_count',
  'labeled_repositories_count',
  'users_count',
];

const isObject = (input: unknown): input is Record<string, unknown> =>
  input !== null && typeof input === 'object' && !Array.isArray(input);

const isCount = (input: unknown): input is number =>
  typeof input === 'number' && Number.isSafeInteger(input) && input >= 0;

const isTimestamp = (input: unknown): input is string =>
  typeof input === 'string' && input.endsWith('Z') && Number.isFinite(Date.parse(input));

export function readEvents(input: unknown): EventsSnapshot {
  if (!isObject(input) || !isTimestamp(input.updated_at_utc) ||
      !isObject(input.events_by_platform) ||
      !Object.values(input.events_by_platform).every(isCount) ||
      !eventMetrics.every((key) => isCount(input[key]))) {
    throw new Error('Invalid events snapshot');
  }
  const snapshot = input as EventsSnapshot;
  const events_by_platform = Object.fromEntries(
    codePlatforms.map((platform) => [platform, snapshot.events_by_platform[platform] ?? 0]),
  ) as EventsSnapshot['events_by_platform'];
  const events_count = Object.values(events_by_platform).reduce((total, count) => total + count, 0);
  return { ...snapshot, events_by_platform, events_count };
}

export function readPackages(input: unknown): PackagesSnapshot {
  if (!isObject(input) || !isTimestamp(input.updated_at_utc) ||
      !Array.isArray(input.registries) ||
      !input.registries.every((row) =>
        isObject(row) && typeof row.registry === 'string' && typeof row.ecosystem === 'string' &&
        registryMetrics.every((key) => row[key] == null || isCount(row[key])))) {
    throw new Error('Invalid registry snapshot');
  }
  const totals = input.totals;
  // Older snapshots contain featured-registry sums without a full-count timestamp.
  const fullTotals = isObject(totals) && isTimestamp(totals.counts_as_of_utc) &&
    registryMetrics.every((key) => isCount(totals[key])) ? totals as SupplyTotals : undefined;
  return { ...(input as PackagesSnapshot), totals: fullTotals };
}

export function getHuggingFaceCounts(registry: Registry, displayModelCount?: number | null): RegistryCounts {
  if (displayModelCount == null) return registry;

  const ratio = registry.packages_count ? displayModelCount / registry.packages_count : null;
  const scale = (count: number | null) => ratio == null || count == null ? null : Math.round(count * ratio);

  return {
    packages_count: displayModelCount,
    versions_count: scale(registry.versions_count),
    dependencies_count: scale(registry.dependencies_count),
  };
}

type SnapshotState<T> = {
  data: T | null;
  busy: boolean;
  failed: boolean;
};

export function useSnapshot<T>(url: string, parse: (input: unknown) => T, refresh: number) {
  const [state, setState] = useState<SnapshotState<T>>({ data: null, busy: true, failed: false });

  useEffect(() => {
    let active = true;
    let request: AbortController | null = null;

    async function update() {
      if (request) return;
      const controller = new AbortController();
      request = controller;
      const deadline = window.setTimeout(() => controller.abort(), 12_000);
      setState((previous) => ({ ...previous, busy: true }));

      try {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Snapshot request failed');
        const data = parse(await response.json());
        if (active) setState({ data, busy: false, failed: false });
      } catch {
        if (active) setState((previous) => ({ ...previous, busy: false, failed: true }));
      } finally {
        clearTimeout(deadline);
        request = null;
      }
    }

    function updateWhenVisible() {
      if (!document.hidden) void update();
    }

    void update();
    const interval = window.setInterval(updateWhenVisible, 60_000);
    document.addEventListener('visibilitychange', updateWhenVisible);
    return () => {
      active = false;
      request?.abort();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', updateWhenVisible);
    };
  }, [url, parse, refresh]);

  return state;
}
