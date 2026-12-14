# Label Data

OpenDigger label metrics are available under [CC0 1.0 Universal](./data-license.md). Attribution is encouraged and optional.

OpenDigger uses labels to associate repositories, organizations, and users on code hosting platforms with projects, companies, technology areas, and other dimensions. A repository can belong to several labels. For example, `X-lab2017/open-digger` belongs to the OpenDigger project, the X-lab and Mulan communities, and the China division. [OpenDigger repository metadata](https://oss.open-digger.cn/github/X-lab2017/open-digger/meta.json)

## Label categories

Label definitions live in `labeled_data/` in the OpenDigger repository. Each definition specifies its classification in `type`. For example, `:communities/xlab/open_digger` is stored under `communities/` and has type `Project`. [Label definitions](https://github.com/X-lab2017/open-digger/tree/master/labeled_data)

| Category | Source directory | Types | Purpose |
| --- | --- | --- | --- |
| Projects | `projects/` | `Project` | Group the repositories and organizations that make up an open source project |
| Communities | `communities/` | `Community` | Describe open source communities and their projects or members |
| Companies | `companies/` | `Company` | Describe companies and their associated open source organizations and projects |
| Foundations | `foundations/` | `Foundation` | Describe open source foundations, sub-foundations, and projects |
| Geographic divisions | `divisions/` | `Division-0`, `Division-1` | Group entities by country or region and its first-level administrative divisions |
| Technology areas | `technology/` | `Tech-0` through `Tech-3` | Group projects by technology and subfield, such as Agentic AI |
| Application domains | `application_domain/` | `Domain-0` | Group projects by application category, such as system software, software tools, or libraries and frameworks |
| Industries | `industries/` | `Industry-0` | Classify projects by the economic activity they serve, using the 20 NAICS 2022 sectors |
| Universities | `universities/` | `University-0`, `University-1` | Describe universities and their units and projects |
| Research institutions | `institutions/` | `Institution-0`, `Institution-1` | Describe research institutions and their units and projects |
| Government agencies | `agencies/` | `Agency-0`, `Agency-1` | Describe government agencies and their associated projects |
| Bots | `bot/` | `Bot` | Identify bot accounts on code hosting platforms |

### Identifiers and membership

- A label ID starts with `:` and follows the path relative to `labeled_data/`. Omit `.yml` for individual files and `/index.yml` for directory labels. For example, `communities/xlab/open_digger.yml` becomes `:communities/xlab/open_digger`, and `divisions/CN/index.yml` becomes `:divisions/CN`. Preserve the original capitalization.
- In YAML, `data.platforms` can list repositories (`repos`), organizations (`orgs`), and users (`users`) with their platform-specific numeric IDs and names. A repository can match by its own ID or by its organization's ID.
- `data.labels` references other labels. A parent recursively includes the referenced labels' entities and deduplicates them by platform, entity kind, and ID. Several parents, such as a community and a technology area, can reference the same project label.

## Read label metadata

Remove the leading `:` from the label ID and preserve its capitalization to fetch JSON at `https://oss.open-digger.cn/{label-path}/meta.json`. [OpenDigger project metadata](https://oss.open-digger.cn/communities/xlab/open_digger/meta.json) · [China division metadata](https://oss.open-digger.cn/divisions/CN/meta.json)

The monthly export covers `Project`, `Company`, `Foundation`, `University-0`, `Institution-0`, `Agency-0`, `Tech-0`, and `Division-0`. If a label's metadata URL returns `404`, look up its definition and membership in the corresponding YAML file. [Monthly export code](https://github.com/X-lab2017/open-digger/blob/master/src/cron/tasks/monthlyExport.ts)

| Field | Meaning |
| --- | --- |
| `id` | Full label ID, such as `:communities/xlab/open_digger` |
| `type` | Resource type, set to `label` |
| `label_type` | Label classification, such as `Project` |
| `updatedAt` | Export update time as a Unix timestamp in milliseconds |
| `name`, `name_zh` | English and Chinese names |
| `description`, `description_zh` | English and Chinese descriptions |
| `labels` | Ancestor labels within the export scope. May include multiple levels. Each entry contains `id`, `name`, `name_zh`, and `type` |
| `repos` | Up to five representative repositories or organizations ranked by total Global OpenRank across the current and previous calendar years. Each entry contains `platform` and `name` |
| `contributions` | GitHub contributions over the past year, grouped by contributors' known country or region. Each entry contains `country`, `country_zh`, `developers` (distinct contributor count), and `openrank` (sum of normalized Community OpenRank) |

Chinese fields may be empty strings when translations are unavailable. The `labels`, `repos`, and `contributions` fields may be absent depending on available data. For complete membership, follow the source YAML and its label references.

Here is a snapshot of the OpenDigger project label metadata.

```json
{
  "updatedAt": 1796197151525,
  "type": "label",
  "id": ":communities/xlab/open_digger",
  "name": "OpenDigger",
  "name_zh": "",
  "description": "OpenDigger is an open source analysis platform for open source data.",
  "description_zh": "OpenDigger 是一个开源数据分析平台。",
  "label_type": "Project",
  "labels": [{ "id": ":divisions/CN", "name": "China", "name_zh": "中国", "type": "Division-0" }],
  "repos": [
    { "platform": "GitHub", "name": "X-lab2017/open-digger" },
    { "platform": "GitHub", "name": "X-lab2017/open-digger-website" },
    { "platform": "GitHub", "name": "X-lab2017/open-digger-mcp-server" }
  ],
  "contributions": [{ "country": "China", "country_zh": "中国", "developers": 6, "openrank": 38.75 }]
}
```

## Find labels and metrics from a repository

1. Open `https://oss.open-digger.cn/{platform}/{owner}/{repo}/meta.json` and read its `labels` array. Each entry has the `id`, `name`, and `type` of a published label the repository belongs to. [OpenDigger repository metadata](https://oss.open-digger.cn/github/X-lab2017/open-digger/meta.json)
2. Take a label ID such as `:communities/xlab/open_digger` and use the path rule above to fetch its metadata. `Community` labels can appear in a repository's `labels` array. Their full definitions are available in the corresponding YAML files.
3. Open a metric file such as `openrank.json` or `activity.json` in the same label directory. Label metrics aggregate the repositories covered by the label and are available by month, quarter, or year. Labels can cover the same repository, so deduplicate members before computing metrics for a combined scope. [Project Global OpenRank data](https://oss.open-digger.cn/communities/xlab/open_digger/openrank.json) · [Metrics usage guide](./metrics/metrics-usage-guide.md)
