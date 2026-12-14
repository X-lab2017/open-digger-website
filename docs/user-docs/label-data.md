# 标签数据

OpenDigger 发布的标签指标数据采用 [CC0 1.0 Universal](./data-license.md)，可自由使用。建议注明数据来源，署名自愿。

OpenDigger 使用标签把代码托管平台上的仓库、组织和用户关联到项目、企业、技术领域等分析维度。一个仓库可以同时属于多个标签。例如，`X-lab2017/open-digger` 属于 OpenDigger 项目、X-lab 社区、木兰社区和中国区划标签。 [OpenDigger 仓库元数据](https://oss.open-digger.cn/github/X-lab2017/open-digger/meta.json)

## 标签分类

标签定义维护在 OpenDigger 仓库的 `labeled_data/` 中。目录表示维护位置，`type` 表示标签类型。例如，`communities/` 下的 `:communities/xlab/open_digger` 类型为 `Project`。 [标签定义源码](https://github.com/X-lab2017/open-digger/tree/master/labeled_data)

| 分类 | 源目录 | 类型 | 用途 |
| --- | --- | --- | --- |
| 项目 | `projects/` | `Project` | 将同一开源项目的代码托管组织和仓库归在一起 |
| 社区 | `communities/` | `Community` | 描述开源社区及其相关项目或成员 |
| 企业 | `companies/` | `Company` | 描述企业及其相关开源组织和项目 |
| 基金会 | `foundations/` | `Foundation` | 描述开源基金会、子基金会及其项目 |
| 地理区划 | `divisions/` | `Division-0`、`Division-1` | 按国家或地区及其下一级行政区划归集实体 |
| 技术领域 | `technology/` | `Tech-0` 至 `Tech-3` | 按技术领域及其细分方向归类，例如 Agentic AI |
| 应用领域 | `application_domain/` | `Domain-0` | 按应用形态归类，例如系统软件、软件工具、库与框架 |
| 行业 | `industries/` | `Industry-0` | 按项目所服务的经济活动归类，采用 NAICS 2022 的 20 个行业大类 |
| 高校 | `universities/` | `University-0`、`University-1` | 描述高校及其下属单位和项目 |
| 科研机构 | `institutions/` | `Institution-0`、`Institution-1` | 描述科研机构及其下属单位和项目 |
| 政府机构 | `agencies/` | `Agency-0`、`Agency-1` | 描述政府机构及其相关项目 |
| 机器人 | `bot/` | `Bot` | 标识代码托管平台上的机器人账号 |

### 标识和成员关系

- 标签 ID 以 `:` 开头，后面是相对于 `labeled_data/` 的路径。普通文件省略 `.yml`，目录标签省略 `/index.yml`。例如，`communities/xlab/open_digger.yml` 对应 `:communities/xlab/open_digger`，`divisions/CN/index.yml` 对应 `:divisions/CN`。使用 ID 时保留原有大小写。
- YAML 中的 `data.platforms` 可直接列出仓库（`repos`）、组织（`orgs`）和用户（`users`），并记录它们在平台上的数字 ID 和名称。仓库可通过自身的仓库 ID 或所属组织的 ID 匹配标签。
- `data.labels` 引用其他标签。父标签会递归汇总被引用标签的实体，并按平台、实体类别和 ID 去重。同一个项目标签可以被社区、技术领域等多个上级标签引用。

## 读取标签元数据

从标签 ID 去掉开头的 `:`，保留路径大小写，然后在 `https://oss.open-digger.cn/{标签路径}/meta.json` 读取 JSON。 [OpenDigger 项目元数据](https://oss.open-digger.cn/communities/xlab/open_digger/meta.json) · [中国区划标签元数据](https://oss.open-digger.cn/divisions/CN/meta.json)

月度导出任务覆盖 `Project`、`Company`、`Foundation`、`University-0`、`Institution-0`、`Agency-0`、`Tech-0` 和 `Division-0`。如果某个标签的元数据地址返回 `404`，可以到对应的 YAML 文件确认定义和成员。 [月度导出代码](https://github.com/X-lab2017/open-digger/blob/master/src/cron/tasks/monthlyExport.ts)

| 字段 | 含义 |
| --- | --- |
| `id` | 完整标签 ID，例如 `:communities/xlab/open_digger` |
| `type` | 此类元数据的资源类型，值为 `label` |
| `label_type` | 标签分类，例如 `Project` |
| `updatedAt` | 导出数据的更新时间，Unix 毫秒时间戳 |
| `name`、`name_zh` | 英文名称、中文名称 |
| `description`、`description_zh` | 英文描述、中文描述 |
| `labels` | 在导出范围内的上级标签，可包含多级祖先。每项包含 `id`、`name`、`name_zh`、`type` |
| `repos` | 按当年及上一自然年的全域 OpenRank 累计值选出的代表性仓库或组织，最多 5 项。每项包含 `platform` 和 `name` |
| `contributions` | 最近一年 GitHub 贡献者按已知国家或地区汇总的分布。每项包含 `country`、`country_zh`、`developers`（去重人数）和 `openrank`（归一化社区 OpenRank 之和） |

缺少翻译时，中文字段可能为空字符串。`labels`、`repos` 和 `contributions` 取决于导出时可用的数据，可能缺省。需要完整成员定义时，请查看源 YAML 及其引用的标签。

下面是 OpenDigger 项目标签元数据的一个快照。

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

## 从仓库查找标签和指标

1. 打开仓库的 `https://oss.open-digger.cn/{platform}/{owner}/{repo}/meta.json`，读取其 `labels` 数组。这里的每一项是仓库所属的公开标签，包含 `id`、`name` 和 `type`。 [OpenDigger 仓库元数据](https://oss.open-digger.cn/github/X-lab2017/open-digger/meta.json)
2. 从中选取 `:communities/xlab/open_digger` 等标签 ID，按上一节的路径规则查看标签元数据。社区类型 `Community` 可以出现在仓库的 `labels` 中，社区标签本身的完整定义可在对应的 YAML 中查阅。
3. 在同一标签目录下打开相应指标文件，例如 `openrank.json` 或 `activity.json`。标签指标按该标签覆盖的仓库汇总，可按月、季度或年读取。由于不同标签可能覆盖同一仓库，合并范围时需要先对成员去重。 [项目全域 OpenRank 数据](https://oss.open-digger.cn/communities/xlab/open_digger/openrank.json) · [指标数据使用指南](./metrics/metrics-usage-guide.md)
