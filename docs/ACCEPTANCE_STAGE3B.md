# 阶段三B验收报告 · 可追溯液冷样板链

> 日期：2026-12-30  
> 状态：阶段三B完成并发布到线上  
> 线上：https://46387278.github.io/ai-industry-atlas/  
> 范围：只深化一条有来源的样板链，不是完整液冷BOM/全市场数据库

## 1. 本阶段做了什么

在阶段三A验收并发布后，阶段三B把液冷样板从“系统/模块/关键部件”继续向下拆到**材料、制造工艺、生产设备、检测设备/工序**，并把新增关系、企业与证据接入统一节点页、BOM工作台、学习路线和创业机会草案。

### 数据从A到B

| 数据 | 阶段三A | 阶段三B | 变化 |
|---|---:|---:|---:|
| 新样板节点 | 8 | **18** | +10 |
| └ 系统/模块/零部件 | 8 | 8 | 保持 |
| └ 材料 | 0 | **3** | 不锈钢板片、纯铜钎料、铜 |
| └ 工艺 | 0 | **4** | 真空钎焊、可控气氛钎焊、搅拌摩擦焊、CNC精密加工 |
| └ 生产设备 | 0 | **2** | 真空钎焊炉、氦质谱检漏仪/检漏设备 |
| └ 检测/测试 | 0 | **1** | 氦质谱检漏/密封性测试 |
| BOM组成边 | 7 | 7 | 保持（BOM组成与深层关系分开） |
| 通用语义关系`relations` | 0 | **15** | 需要材料/制造工艺/使用设备/检测对象 |
| 来源 | 11 | **14** | 新增Vertiv单相TCS指南、CONSARC手册、中科科仪新闻 |
| 证据 | 12 | **15** | 逐条主题/来源/定位/可信度/限定备注 |
| 企业 | 7 | **9** | 新增CONSARC、中科科仪KYKY |
| 企业供应线索 | 6 | **8** | 真空钎焊炉、氦质谱检漏设备 |
| 技术路线 | 2 | 2 | 保持 |
| 市场/需求信号 | 1 | 1 | 保持，仅行业观察，无新增市场规模数字 |
| 机会研究草案 | 1 | **2** | 新增“液冷板换/冷板的真空钎焊与氦质谱检漏配套”，仍为D级非结论 |
| 认知路线站数 | 15 | **20** | 液冷链从5站扩为10站 |

旧版594节点及98/98线索数量、未核验状态不变；迁移统计与基线哈希不变。

## 2. 新增的深层关系（15条）

### 冷板路线（厂商/设计选项，不概括所有路线）

- 冷板 → 铜：`requires_material`，证据为Lucas Milhaupt技术文章与Wieland冷板产品页。
- 冷板 → 真空钎焊：`made_by_process`，Lucas文章称铜质微通道冷板密集流道可采用真空钎焊。
- 冷板 → 可控气氛钎焊：`made_by_process`，同一公开文章将可控气氛钎焊并列为另一可能路线。
- 冷板 → 搅拌摩擦焊：`made_by_process`，Wieland称其部分冷板采用摩擦搅拌焊接结构。
- 冷板 → CNC精密加工：`made_by_process`，Wieland把CNC加工作为冷板制造技术选项之一。

### 板式换热器 → 材料/工艺 → 设备

- 板换 → 不锈钢板片：`requires_material`。Vertiv CoolCenter资料称其钎焊式板换标准材料为不锈钢；Vertiv单相TCS部署指南索引列304L/316L或更高等级为优先。
- 板换 → 纯铜钎料：`requires_material`。Vertiv CoolCenter资料描述其板换采用纯铜焊料、真空钎焊炉制造。
- 板换 → 真空钎焊：`made_by_process`。Vertiv特定产品资料明确该路线，部署指南列真空钎焊为可接受焊法并强调氧化物/洁净度控制。
- 真空钎焊 → 纯铜钎料：`requires_material`，铜基钎料用于该类钎焊连接，具体牌号待产品确认。
- 真空钎焊 → 真空钎焊炉：`process_uses_equipment`，Vertiv资料提及真空钎焊炉，CONSARC手册公开提供高真空钎焊炉用于换热器/流体冷却器等。

### 检测

- 氦质谱检漏 → 氦质谱检漏仪/检漏设备：`process_uses_equipment`，中科科仪、皖仪科技公开披露产品/方案。
- 氦质谱检漏 → 冷板：`inspection_for`，皖仪科技列冷板为检测对象；Lucas文章提到铜微通道冷板配合氦质谱检漏与气密性测试。
- 氦质谱检漏 → Manifold、UQD、CDU：`inspection_for`，来自皖仪科技方案/中科科仪应用披露，证据置信度按语境分配（direct/低）。

所有关系包含`description/context/evidenceIds/confidence/status`；UI如实显示这些限定。例如“真空钎焊是某些产品/厂商的可接受路线”，**没有**写成“所有板换/冷板必须采用某工艺”。

## 3. 新增界面与演示

### 3.1 BOM工作台深化

- 顶部范围从Stage 3A“最小入口”更新为Stage 3B“**一条可追溯样板链，不是完整液冷BOM**”；动态显示18节点、7 BOM边、15深层关系。
- 新增材料/工艺/设备/检测图例。
- 选择“板式换热器”后，右侧显示3条材料/工艺关系：不锈钢板片、纯铜钎料、真空钎焊。
- 点击“真空钎焊”后，右侧显示4条关系：冷板、板式换热器（制造工艺）、纯铜钎料（需要材料）、真空钎焊炉（使用设备）。
- 可继续点击“真空钎焊炉”，再打开完整节点档案，看到供应商CONSARC及2条证据；真实浏览器自动化验证通过。
- 右侧支持“返回上一个查看节点”，深层节点不是BOM直接子件时明确标“深层关联节点”。
- 新材料/工艺/设备/检测的节点页都有统一的“一分钟看懂＋关键技术＋上下游/深层关系＋供应线索＋证据”。
- 截图：`docs/qa/13-teardown-deep.png`（板换深层关系）、`14-process-deep.png`（真空钎焊关系）、`15-furnace-node.png`（炉设备节点与供应商/证据）。

### 3.2 认知路线扩展

第二条路线题目更新为“从液冷系统一路拆到材料、工艺和检漏”，从5站扩到10站，新增：

6. 不锈钢板片（材料）
7. 纯铜钎料（材料）
8. 真空钎焊（工艺）
9. 真空钎焊炉（设备）
10. 氦质谱检漏（检测）

每站仍保持固定入门结构 + 下一步追问；目标仍是让非技术读者理解“为什么需要”，而不是死记专业名词。

### 3.3 创业机会新增第二份D级草案

- `opp.liquid_cooling_brazing_leak_service.draft`：液冷板换/冷板的真空钎焊与氦质谱检漏配套。
- 类别：中型专业制造、材料及工艺创新、检测/维修/技术服务。
- 13问全部填写：
  - 有公开技术背景（工艺、材料、设备、检漏方法）；
  - 客户、采购理由、资源投入、认证等关键项仍为待验证假设；
  - 6/13回答为`unverified_hypothesis`，其余为`company_disclosure`/`industry_estimate`/`reasoned_inference`；
  - 供给缺口/交期/质量投诉无证据，明确写“不能判断存在缺口”；
  - 3条假设（客户是否外协、是否能差异化、订单/利用率是否覆盖投资）+ 5项验证（客户地图/访谈、规范、设备报价与产能模型、样件试验、反制替代与反方证据）；
  - 证据等级D、非结论、不构成投资建议。
- 截图：`docs/qa/09-opportunities.png`（两份草案）、`10-opportunity-detail.png`（第二份完整档案）。

### 3.4 搜索/企业

- 搜索可直达“真空钎焊”“氦质谱检漏”“中科科仪”“CONSARC”和新增机会。
- 企业页新增CONSARC（真空铝钎焊炉/真空脱油炉）与中科科仪（E-13系列氦质谱检漏仪、定制检漏设备）及对应证据/应用节点。

## 4. 来源与证据边界

### 新增来源

1. Vertiv《Guidelines for Deployment of Single-Phase Technology Cooling System》(SL-800562) PDF — `src.vertiv.single_phase_tcs`。自动访问HTTP 200。目前证据陈述依据公开搜索索引的第5.3/5.4节摘要，**尚未人工打开PDF逐字核对上下文**；`ev.vertiv.tcs.material_weld.notes`已明确标注，待阶段三C/终验人工核对。
2. CONSARC《Vacuum Aluminum Brazing and Vacuum Deoiling Furnaces》手册 — `src.consarc.vab`，HTTP 200。企业产品宣传；其展示的是铝钎焊炉示例，不能据此断言所有真空钎焊炉均适用铜/不锈钢或某具体冷板工件。
3. 中科科仪《亮相深圳国际数据中心液冷技术展览会》— `src.kyky.leak`，HTTP 200。企业新闻；具体灵敏度/节拍/型号需数据表与打样确认。

### 来源环境说明

全部14个URL自动连通性检查：8个HTTP 200（含新增3个）、1个PDF可下载但在20秒超时前未接收完整文件、4个向自动客户端返回403（出版商反爬/访问限制）、1个国标页面curl TLS握手失败。阶段三A报告已记录，阶段三B新增3个均200。

### 仍需人工核验

- Vertiv指南PDF原文逐字；其适用版本/地区/产品范围。
- CONSARC炉型是否支持铜/不锈钢板换及具体温区、真空度、产能、报价。
- 中科科仪与皖仪科技具体检漏仪灵敏度、响应、节拍、氦气回收/自动化、客户案例；目前仅企业公开披露。
- 各厂商公布的工艺是**示例或选项**，不是行业统一BOM；未完成跨客户一致性核对。
- 没有将任何公司披露升级为独立事实；所有证据徽章保持企业披露/行业估计/推断身份。

## 5. 测试结果

### 5.1 数据校验（`npm run validate:data`）

```
schemaValid: true
legacy: nodes 594, companyLeads 98, techLeads 98
curated: nodes 18, relations 15, bomEdges 7, companies 9, offerings 8,
         techRoutes 2, marketSignals 1, evidence 15, sources 14,
         opportunities 2, learningPaths 2, learningSteps 20
errors: schema[] curated[] legacy[]
```

校验还验证每个节点证据引用被证据`subjectIds`反向包含，所有关系端点存在，材料→工艺→设备→检测链引用完整。

### 5.2 Vitest（`npm test`）

```
✓ src/lib/search.test.ts    (6 tests)
✓ src/lib/validation.test.ts (10 tests)
Test Files  2 passed (2)
Tests       16 passed (16)
```

新增覆盖：Stage 3B节点类型计数3材料/4工艺/2设备/1检测；15条关系；机会2份D级非结论；工艺关系上下文限定（“可能采用”“不代表所有炉型”）；低置信检测关系；索引摘要待人工核对备注；搜索新增设备企业/机会。

### 5.3 生产构建

`npm run build` 通过：68 modules transformed；JS 730.09kB（gzip176.31kB）、CSS85.99kB（gzip19.21kB）、dist index0.91kB。仅Vite chunk>500kB提示，因数据内嵌初始包；不阻止构建。Stage3B生产构建后用`npm run preview`跑完整E2E（见下）；线上发布另见第7节。

### 5.4 Playwright真实Chrome（`tests/e2e_smoke.py`，结果 `docs/qa/e2e-results.json`）

新增Stage3B实测结果：

```
Stage3B.plateHeatExchangerRelations 3
Stage3B.processRelations 4
Stage3B.furnaceSupplier "CONSARC"
Stage3B.furnaceEvidence 2
curatedCDU: explanation4, evidence4, suppliers2
teardown: 18 nodes / 7 BOM edges / 15 relations
opportunity: dossiers2, gradeD, isConclusion false, questions13,
             hypothesisAnswers6, assumptions3, nextActions5, evidenceCards8
workspace: 6 rows, persistedAfterReload true, exportImportRoundTrip true
legacyCompanySearch: ASML hits..., unverifiedBadge true
pageErrors []
consoleErrors []
```

原有阶段三A回归项（认知、旧地图、搜索、收藏/标记/对比、工作区和导入导出）仍全部通过。E2E脚本在Stage3B dev和生产preview均运行；截图内固定对比栏/scroll重置为自动化截图行为，不影响页面功能。

### 5.5 手机宽度（`tests/e2e_responsive.py`）

390×844，14个路由均无文档级横向溢出：
home, learn, map, legacyNode, curatedNode, materialNode, processNode, equipmentNode, inspectionNode, teardown, opportunities, opportunityDetail, methodology, workspace。
新增4个材料/工艺/设备/检测节点已覆盖。`pageErrors=[]`。

## 6. 发布记录与版本保护

### 原版与线上

- 原始本地文件`AI-产业链全景图/index.html`保持88,256 bytes，SHA256 `c109b510e1c5ea29e4da9f210f2a26d943135e956cf78821b95b0b3c2466ec8d`，未覆盖。
- 部署仓库`E:\AI-Industry-Atlas-Publish`：
  - `69754bc` → 标签`v1-atlas-69754bc`（原单文件v1）；
  - `1790d83` → `release: launch Laminar cognition-first research workbench (Stage 3A)`（用户验收后首次上线）；
  - `2fbfbce` → `release(stage3b): publish traceable liquid cooling materials, process, equipment and inspection chain`；线上产物`assets/index-CPzrEQU5.js`、`assets/index-DbCYtf1e.css`。
- 阶段三A线上已验证：真实Chrome打开HTTPS，状态200，无坏资源，3入口、2路线、产品拆解BOM 7行可操作。
- 阶段三B在完成构建/测试后同步到同一GitHub Pages地址。2026-12-30上线后以真实Chrome访问：首页正常加载；产品拆解显示阶段三B边界、18节点/7 BOM边/15深层关系；点击板式换热器出现3条深层关系（不锈钢板片、纯铜钎料、真空钎焊），点击真空钎焊出现4条关系（冷板、板式换热器、纯铜钎料、真空钎焊炉）；创业机会显示2张D级卡片、0个已证实结论；`pageErrors=[]`、`badResponses=[]`；线上证据截图`docs/qa/live-stage3b-teardown.png`。

### 新工作仓库Git

- `main` / `v1-atlas-69754bc` → `4571c16`（归档原版+阶段二方案）
- `v2-research-platform` 阶段三A提交：
  - `e997c06` docs: approve stack and scope
  - `ffd5f29` feat: deliver Stage 3A research workbench
  - `3aedf14` docs: add runbook/data dictionary/acceptance
- 阶段三B功能/数据/UI/测试提交：`c56c35c` `feat(stage3b): deepen traceable liquid cooling chain to materials, process, equipment and inspection`。
- 阶段三B线上发布提交（部署仓库main）：`2fbfbce`；Stage3A首次线上`1790d83`；v1原单文件基线`69754bc`仍保留tag。

## 7. 阶段三B边界与下一阶段要求

已完成目标内的阶段三B最小纵向样板：一条液冷链可以从系统→部件→材料/工艺/设备/检测，并以可点击关系与证据支撑；这已超出“只有UI骨架”的3A，但仍不是完整液冷数据库。

未做/不建议直接用于决策：

- 未做完整BOM（泵叶轮/轴/轴承/机械密封/电机，阀门、密封件、传感器等部件级深拆）。
- 未做客户访谈、供应商报价、订单/询盘、不良率、交期/产能/质量数据，不得宣称市场缺口或投资结论。
- D级草案只作研究起点；开发付费之前必须先验证假设和反方证据。
- 下一阶段建议先由用户验收3B内容范围/证据口径，再选择是否进入阶段三C；不自动扩大为大量未核实数据。
