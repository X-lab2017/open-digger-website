const zh = {
  title: '开源数据分析平台',
  intro: '探索跨平台开源协作、软件供应链和模型数据。使用开放的事件、指标和标签开展分析，或构建自己的数据应用。',
  dataStatus: '查看数据状态',
  documentation: '阅读文档',
  overview: '数据概览',
  events: '代码平台事件',
  packages: '供应链制品包',
  models: 'Hugging Face 模型',
  loading: '正在读取数据',
  unavailable: '暂时无法读取数据',
  resources: '使用 OpenDigger 数据',
  metrics: ['指标使用指南', '获取 OpenRank、活跃度及 CHAOSS 指标，查看数据格式与接入示例。'],
  playground: ['指标体验', '选择仓库或开发者，在浏览器中直接查看指标图表。'],
  labels: ['标签数据', '用项目、组织和技术领域标签分析开源生态。'],
  applications: '下游应用',
  openShare: '基于 OpenDigger 指标和榜单，洞察开源项目与开发者活动。',
  hyperCrx: '在 GitHub 页面中查看项目和开发者的开源指标。',
  openGalaxy: '以星系可视化探索开源项目与协作网络。',
};

const en: typeof zh = {
  title: 'Open source analytics platform',
  intro: 'Explore cross-platform collaboration, software supply chains and model data. Use open events, metrics and labels for analysis or to build your own data applications.',
  dataStatus: 'View data status',
  documentation: 'Read the docs',
  overview: 'Data at a glance',
  events: 'Code platform events',
  packages: 'Supply-chain packages',
  models: 'Hugging Face models',
  loading: 'Loading data',
  unavailable: 'Data unavailable',
  resources: 'Use OpenDigger data',
  metrics: ['Metrics guide', 'Access OpenRank, activity and CHAOSS metrics with data formats and integration examples.'],
  playground: ['Metrics playground', 'Choose a repository or developer and explore their metrics in your browser.'],
  labels: ['Label data', 'Explore open source by project, organisation and technology using labels.'],
  applications: 'Downstream applications',
  openShare: 'Explore open source project and developer activity using OpenDigger metrics and rankings.',
  hyperCrx: 'View open source metrics for projects and developers directly on GitHub.',
  openGalaxy: 'Explore open source projects and collaboration networks in a galaxy visualisation.',
};

export type HomeCopy = typeof zh;
export const getHomeCopy = (locale: string): HomeCopy => locale === 'en' ? en : zh;
