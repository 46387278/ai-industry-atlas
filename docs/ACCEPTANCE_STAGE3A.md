# 阶段三A验收报告（历史）

> 说明：本报告记录阶段三A首次交付状态。用户验收后已按批准发布，其后阶段三B继续将样板链下钻到材料/工艺/设备/检测；当前状态与数据以`ACCEPTANCE_STAGE3B.md`及README为准。

> 日期：2026-12-30  
> 状态：**阶段三A完成，等待用户验收；阶段三B未开始，线上未发布**

## 1. 交付摘要

| 交付项 | 证据 |
|---|---|
| 新的完整UI | React＋TypeScript＋Vite本地工作台，页面截图见`docs/qa/01…11` |
| 可实际使用的产业地图 | `#/map`：5大环节，可展开直接分支，沿旧层级继续下钻；594节点 |
| 可逐层深入的产品拆解入口 | `#/teardown`：8个样板节点、7条BOM边；只到模块/关键部件级，非完整BOM |
| 可查看的零部件信息 | 冷板、CDU循环泵、板式换热器、过滤器、Manifold、UQD；每个有用途/问题/为什么AI需要/类比/关键技术/上下游/证据 |
| 可查看的材料信息 | 结构/界面已支持`material`以及材料—工艺—设备—检测关系，但阶段三A**没有编造材料/工艺深拆记录**；界面明确“待阶段三B逐档” |
| 创业机会研究入口 | `#/opportunities`：D级研究草案，13问、证据身份、3假设、5下一步；非结论 |
| 可追溯来源 | 11来源、12证据逐条挂接；来源台账在`#/methodology` |
| 本地运行说明 | 项目根`README.md` |
| 测试结果 | 本报告第4节、`docs/qa/e2e-results.json`、`responsive-results.json` |
| Git变更记录 | 标签`v1-atlas-69754bc`；分支`v2-research-platform`；见第6节 |

## 2. 用户要求的边界逐项核对

| 要求 | 执行结果 |
|---|---|
| 原版本地文件和GitHub Pages线上版本保持不变 | 原`AI-产业链全景图/index.html`未改动（88,256 bytes）；SHA256与归档快照一致：`c109b510…466ec8d`；公网`main`仍是`69754bc`，阶段三A未push |
| 新版本独立工作目录、独立Git分支，不覆盖原版 | 独立目录`AI-产业研究平台-v2`，独立Git仓库；基线在`main`/tag，工作分支`v2-research-platform` |
| React＋TS＋Vite先确认必要性/维护成本再实施 | 先记录`docs/ADR-001-技术栈.md`：多视图状态、多对多查询、证据徽章、类型/测试需求已超过单HTML可维护边界；拒绝后端/账号 |
| 产品优先级：认知第一、拆解第二、机会第三 | 首页首屏主CTA是10分钟认知路线；三个入口编号01产业地图(含认知)、02拆解、03机会；导航顺序一致；阶段三A内容量与打磨优先认知 |
| 认知适合非专业人士循序渐进 | 2条路线15站；每站固定“是什么/问题/为什么AI需要/类比/下一步追问”；全部用白话解释，术语出现前先讲因果；可标记已读和看到进度 |
| 液冷作为第一条样板链，阶段三A只建必要结构和入口，不提前编造完整BOM | 8节点、7条BOM边，仅到模块/关键部件；页面显式横幅“不是完整液冷BOM”；“材料/工艺/生产设备/检测设备”四格全部标“待建档”；可替代性`unknown`、数量仅给语境，不伪造精准用量 |
| 旧594节点保留并明确未核验，不得升级为事实 | 自动测试验证594全保留、唯一稳定ID594、145内部/449末级、最大深度5；旧节点全`legacy_unverified+label_only`；98企业线索+98技术线索保留为`unverified`且`evidenceIds=[]`；旧TOP3不再当作已证实排名 |
| 不引入后端、账号和不必要复杂架构 | 纯静态前端构建；无fetch/API/数据库；状态只在本机`localStorage`；无登录/云同步；导入导出JSON |

## 3. 实际操作的UI与演示

完整桌面截图在`docs/qa/`：

1. `01-home.png`：首页——主修认知CTA、认知深度阶梯、三入口、路线、数据可信边界。
2. `02-learning.png`：认知模式——10站主线、每站4块入门解释、下一步追问、标记已读与进度。
3. `03-map.png`：产业地图——5大环节、展开硬件底座7个直接分支、迁移统计。
4. `04-search.png`：Ctrl+K搜索——搜CDU同时返回节点/企业等；旧线索有未核验标记。
5. `05-node-cdu.png`：统一节点详情——CDU四段解释、关键技术、上下游、来源关联企业与技术路线、4条证据。
6. `06-company.png`：企业档案——皖仪科技公开检测方案、企业披露证据；明确不是排名。
7. `07-compare.png`：混合对比表——旧节点/新样板节点/企业并排；旧节点显示“未建档”。
8. `08-teardown.png`：液冷最小BOM工作台——点击CDU循环泵查看功能/关键性/数量语境/3条边证据；四类下一层待建档。
9. `09-opportunities.png`：机会总览——0已证实结论、D级草案、六类机会与证据等级说明。
10. `10-opportunity-detail.png`：D级研究档案——13问、8个待验证回答、3核心假设、5下一步验证、反方证据缺口。
11. `11-workspace.png`：个人研究工作区——收藏、研究清单、标记、对比篮、学习进度、导出/导入/清空。
12. `mobile-home.png`、`mobile-teardown.png`等：390px响应式截图。

### 演示路径（已由E2E自动执行）

**认知：** 首页→开始10分钟路线→第1站读/标记已读→下一站第2站→直达第10站显示完成面板。

**地图：** 产业地图→展开硬件底座(7)→半导体设备(旧节点)→显示未核验提示、旧技术线索、旧企业线索未核验、7项待补知识字段、10个下级。

**拆解：** 顶栏产品拆解→见“非完整BOM”边界→根系统/AI数据中心液冷系统→点击CDU循环泵→右侧显示“CDU二次侧冷却液回路”、功能“提供冷却液循环所需流量与扬程”、core、数量语境、可替代性未评估、3条证据→四个下一层“待建档”。

**机会：** 顶栏创业机会→D级草案→查看13问→需求证据只有行业观察；供给短缺/客户等为待验证→3条假设→5项下一步→反方证据为0并明确提示需主动寻找。

**研究工作区：** 对旧半导体设备点收藏/加入研究清单/加入对比/标记待验证→搜CDU进入CDU节点并加入对比→搜皖仪进入企业加对比→打开3项对比→工作区刷新后状态仍在→导出JSON→清空→导入恢复6行→全部往返通过。

**搜索旧企业线索：** Ctrl+K搜`ASML`→命中半导体设备/光刻设备/量测检测设备→结果显示旧版“未核验”。

## 4. 测试结果

### 4.1 数据校验（`npm run validate:data`）

```
schemaValid: true
legacy: nodes 594, companyLeads 98, techLeads 98
curated: nodes 8, relations 0, bomEdges 7, companies 7, offerings 6,
         techRoutes 2, marketSignals 1, evidence 12, sources 11,
         opportunities 1, learningPaths 2, learningSteps 15
errors.schema []
errors.curated []
errors.legacy []
```

### 4.2 Vitest单元/数据完整性测试（`npm test`）

```
✓ src/lib/search.test.ts    (5 tests)
✓ src/lib/validation.test.ts (9 tests)
Test Files  2 passed (2)
Tests       14 passed (14)
```

覆盖：JSON Schema、ID唯一、引用不悬空、证据主题挂接、BOM无自环、8/7/11/12等阶段边界、旧594/98/98及未核验名单、机会D级非结论、企业宣传证据未被标成独立事实、搜索旧企业线索标未核验、搜索索引类型。

### 4.3 生产构建（`npm run build`）

- `tsc -b`通过。
- Vite构建通过：68 modules transformed。
- 产物：`dist/index.html` 912 bytes；CSS 82,840 bytes（gzip 18.59kB）；JS 690,691 bytes（gzip164.48kB）。
- Vite仅提示单个chunk>500kB（主要因594节点与证据JSON内嵌进初始包），不阻止构建；阶段三B可按需拆包，当前没有为了警告引入复杂化。
- 已验证同一套E2E跑在**Vite dev(4174)**与**生产preview(4175)**均通过。

### 4.4 Playwright真实Chrome端到端（`tests/e2e_smoke.py`）

结果文件：`docs/qa/e2e-results.json`。

```
home: title/3 mode cards/2 paths
learn: 10 steps, 4 fields/step, finishPanel true
map: 5 sections, expand first -> 7 children
legacyNode: children10, gapFields7, oldLeadsLabeledUnverified true
searchCDU: 14 results (nodes & companies)
curatedCDU: 4 explanation cards, 4 evidence cards, 2 supplier rows
company: 1 offering, 1 evidence card
compare: selected3, rows11
teardown: bomRows7, futureLayers4, inspector CDU循环泵
opportunity: gradeD, isConclusion false, 13 questions, 8 hypothesis answers,
             3 assumptions, 5 next actions
workspace: rowsBefore6, persistedAfterReload true, exportImportRoundTrip true
legacyCompanySearch: titles[...], unverifiedBadge true
pageErrors []
consoleErrors []
```

另做了直接的旧节点工具操作验证：收藏/研究清单/加入对比/标记→localStorage存在；对比栏1/4→2/4→3/4。 

### 4.5 手机宽度响应式（`tests/e2e_responsive.py`）

390×844真实Chrome，10个主路由：`home, learn, map, legacyNode, curatedNode, teardown, opportunities, opportunityDetail, methodology, workspace`全部`document.scrollWidth == innerWidth == 390`、无横向溢出、无page error。结果文件：`docs/qa/responsive-results.json`。

### 4.6 来源链接可访问性（工具探测，不修改数据）

2026-12-30使用curl逐个访问11个公开URL：

- Vertiv CoolChip手册：HTTP 200。
- OCP Cold Plate、Wieland冷板页、Brinkmann泵手册、Lucas Milhaupt钎焊文章：HTTP 200。
- Vertiv CoolCenter PDF：可开始下载，20秒超时前已收到850KB，未等完整文件（大PDF）。
- Danfoss、Stäubli中国、皖仪科技、HPCwire：向自动化客户端返回403（出版商反爬/访问限制）。
- GB/T 48204国标页面：curl的Schannel TLS握手失败。

这些来源最初通过公开搜索来源索引定位；平台没有把HTTP探测结果当作证据质量。阶段三B仍需逐篇打开，摘录原文/页码并尽量做第二来源交叉核验。平台中对所有企业资料均标“企业披露”，对媒体观察标“行业估计”，不写成已独立证实事实。

## 5. 当前明确没有做/没有声称

- 阶段三B没有开始：没有把泵拆到轴、叶轮、轴承、机械密封、电机等；没有材料牌号、制造工艺参数、检测设备台账或完整BOM。
- 没有客户访谈、订单、询盘、交期、质量投诉、市场份额等一手验证；唯一D级机会只是方法演示。
- 没有市场规模数值、增长率、投资回报或财务模型；没有“推荐赛道”。
- 没有账号、后端、云同步、多人协作、付费/评分、股票评级。
- 没有部署线上，没有覆盖原版或公网；原项目仍可独立使用。

## 6. Git与文件变更记录

- 原公网部署仓库`E:\AI-Industry-Atlas-Publish`：`main=69754bc`，未新增提交、未发布。
- 新工作目录`AI-产业研究平台-v2`自有Git：
  - `main`提交`4571c16`：归档v1快照、.gitignore、阶段二方案。
  - 标注标签：`v1-atlas-69754bc` → `4571c16`。
  - 当前分支：`v2-research-platform`。
  - 阶段三A代码、数据、测试、文档提交见`git log --oneline --decorate --stat`。

主要新增/变更文件组：

- 工程：`package.json`、`package-lock.json`、`tsconfig*.json`、`vite.config.ts`、`index.html`。
- 数据：`data/schema/*`、`data/curated/*`（12个JSON文件）、`data/legacy/*`（4个迁移JSON）。
- 脚本：`scripts/migrate-legacy.ts`、`scripts/validate-data.ts`。
- 应用：`src/main.tsx`、`App.tsx`、`types.ts`、`data.ts`、`workspace.tsx`、`styles.css`；`src/components/*`、`src/pages/*`、`src/lib/*`。
- 测试：`src/lib/*.test.ts`（14项）、`tests/e2e_smoke.py`、`tests/e2e_responsive.py`。
- 文档：`README.md`、`docs/ADR-001-技术栈.md`、`docs/DATA_MODEL.md`、本报告、`docs/qa/*`（截图与测试JSON）。

基线归档哈希：原版与归档文件SHA256均为`c109b510e1c5ea29e4da9f210f2a26d943135e956cf78821b95b0b3c2466ec8d`；迁移报告有冻结原版公网main `69754bc`。

## 7. 验收结论

阶段三A交付完成并可本地运行：非技术友好的认知优先、旧594节点有身份地保留、液冷BOM只做必要结构与入口、机会研究只放证据约束的方法草案、个人研究工具仅本机持久化。

**下一步必须等待用户验收；未经批准不进入阶段三B，不推送、不发布线上。**
