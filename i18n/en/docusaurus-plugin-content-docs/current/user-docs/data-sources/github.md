# GitHub

## Data Source

### OpenDigger GitHub Events Archive

OpenDigger independently collects public events from the [GitHub Events API](https://docs.github.com/en/rest/activity/events#list-public-events) and hosts hourly archives at `gharchive.open-digger.net`. Files are available starting September 6, 2026 (UTC) and can be downloaded without signing in. They follow GHArchive’s `YYYY-MM-DD-H.json.gz` naming convention, so existing downloaders can use the same paths with the OpenDigger host. Coverage depends on the public events available through GitHub’s API.

OpenDigger’s event archives are available under [CC0 1.0 Universal](../data-license.md). Attribution is encouraged and optional.

- [Example hourly archive](https://gharchive.open-digger.net/2026-09-06-2.json.gz)
- [Manifest for the same hour](https://gharchive.open-digger.net/2026-09-06-2.manifest.json), with event counts per minute and a SHA-256 checksum to verify the file.

### GHArchive

Before September 2026, OpenDigger used [GHArchive](https://www.gharchive.org/) as its source for archived public GitHub events.

## Missing Data

From May 2025 through September 2026, GHArchive missed a substantial number of GitHub events, leaving significant gaps in OpenDigger’s GitHub event data for that period. See the [GHArchive discussion about missing events](https://github.com/igrigorik/gharchive.org/issues/310).

Earlier known gaps are listed below.

- 2016-10-21-18
- 2018-10-21-23
- 2018-10-22-0 ~ 2018-10-22-1
- 2019-05-08-12 ~ 2019-05-08-13
- 2019-09-12-8 ~ 2019-09-13-5
- 2020-03-05-22
- 2020-06-10-12 ~ 2020-06-10-21
- 2020-08-21-9 ~ 2020-08-23-15
- 2020-10-30-17
- 2021-08-25-17 ~ 2021-08-27-22
- 2021-09-11-9
- 2021-10-22-5 ~ 2021-10-22-22
- 2021-10-23-2 ~ 2021-10-23-22
- 2021-10-24-3 ~ 2021-10-24-22
- 2021-10-25-1 ~ 2021-10-25-22
- 2021-10-26-0 ~ 2021-10-29-17
- 2023-05-14-19
