# GitHub

## 数据来源

### OpenDigger GitHub 事件归档

OpenDigger 通过 [GitHub 公开 Events API](https://docs.github.com/en/rest/activity/events#list-public-events) 独立采集公开事件，并在 `gharchive.open-digger.net` 托管按小时打包的归档。归档从 2026 年 9 月 6 日（UTC）起提供，无需登录即可下载。文件沿用 GHArchive 的 `YYYY-MM-DD-H.json.gz` 命名格式，已有的下载工具可以替换下载域名并沿用原路径。归档的覆盖范围取决于 GitHub API 提供的公开事件。

OpenDigger 发布的事件归档采用 [CC0 1.0 Universal](../data-license.md)，可自由使用。建议注明数据来源，署名自愿。

- [小时归档示例](https://gharchive.open-digger.net/2026-09-06-2.json.gz)
- [同一小时的清单](https://gharchive.open-digger.net/2026-09-06-2.manifest.json)，包含每分钟事件数和用于校验文件的 SHA-256 校验和。

### GHArchive

2026 年 9 月之前，OpenDigger 使用 [GHArchive](https://www.gharchive.org/) 的 GitHub 公开事件归档作为数据来源。

## 数据缺失

2025 年 5 月至 2026 年 9 月期间，GHArchive 漏采了大量 GitHub 事件，导致 OpenDigger 的 GitHub 事件数据在这段时间存在较大缺失。详见 [GHArchive 漏采讨论](https://github.com/igrigorik/gharchive.org/issues/310)。

更早的已知缺失时段如下。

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
