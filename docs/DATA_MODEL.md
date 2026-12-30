# 阶段三A 数据模型与示例

## 1. 设计原则

1. **知识数据与界面分离**：React组件不保存产业事实，只加载、校验、查询和展示`data/`中的JSON。
2. **多对多不是树**：`bomEdges`和`relations`独立于旧版层级树；同一节点可被多个父产品引用。
3. **事实与判断分级**：所有引用证据的数据条目带证据ID；证据进一步指向来源与定位。
4. **旧数据不升级**：归档v1迁入的594个节点只是未核验分类标签；旧企业/旧技术摘要单独保存为`legacy_unverified`线索，`evidenceIds=[]`。
5. **阶段三A保持小而可验证**：只新增8个液冷样板节点、7条BOM边，不制作完整BOM。
6. **无后端、无账号**：收藏、标记、研究清单、对比与学习进度仅在本机`localStorage`，可导出导入JSON。

## 2. 数据目录与当前数量

| 文件 | 集合 | 数量 | 说明 |
|---|---|---:|---|
| `data/schema/knowledge.schema.json` | JSON Schema | 1 | Draft 2020-12；校验13个集合的结构与枚举 |
| `data/curated/nodes.json` | 新样板节点 | 8 | 系统1、模块1、零部件6 |
| `data/curated/relations.json` | 通用关系 | 0 | 结构已定义；阶段三A的BOM关系放独立bomEdges，后续材料/工艺/设备/检测非BOM关系将使用此集合 |
| `data/curated/bomEdges.json` | BOM语境边 | 7 | 系统→CDU/冷板/Manifold/UQD；CDU→泵/板换/过滤器 |
| `data/curated/companies.json` | 企业 | 7 | 仅公开披露的供应/产品角色样本，不是排名 |
| `data/curated/offerings.json` | 企业—节点供应线索 | 6 | 每条挂证据 |
| `data/curated/techRoutes.json` | 技术路线 | 2 | 冷板式直接液冷、浸没式液冷；仅方向性对照 |
| `data/curated/marketSignals.json` | 市场/需求信号 | 1 | 仅一条媒体转述行业观察，标`industry_estimate` |
| `data/curated/evidence.json` | 证据 | 12 | 含类型、陈述、主题节点、来源、定位、日期、可信度、限定备注 |
| `data/curated/sources.json` | 来源 | 11 | 官方标准、企业技术文档/文章、行业组织、媒体 |
| `data/curated/opportunities.json` | 创业机会研究草案 | 1 | D级、非结论、13问、3假设、5验证行动 |
| `data/curated/learningPaths.json` | 认知路线 | 2条 / 15站 | 主修路线10站 + 液冷拆解路线5站 |
| `data/legacy/legacyNodes.json` | 旧版节点 | 594 | 所有节点`legacy_unverified`、`label_only` |
| `data/legacy/legacyCompanyLeads.json` | 旧企业线索 | 98 | TOP3 27、代表71；无证据，非事实排名 |
| `data/legacy/legacyTechLeads.json` | 旧技术线索 | 98 | 无逐条来源，仅编辑线索 |
| `data/legacy/migration-report.json` | 迁移统计 | 1 | 哈希、节点数、层级、唯一ID等自动生成 |

## 3. 新数据集合字段

### `nodes` 产业/产品节点

`id, name, kind, what, problem, whyAI, analogy?, keyTech?, aliases?, tags?, maturity?, reviewStatus, evidenceIds, updatedAt`

- `kind`：`industry / application / scenario / product / system / subsystem / module / component / material / process / equipment / inspection`
- `what`：是什么；`problem`：解决什么问题；`whyAI`：为什么AI产业需要；`analogy`：生活类比。
- 阶段三A中8个节点都有以上解释字段、来源或来源线索，均标`stage3a_seed`。

**示例：CDU**

```json
{
  "id": "module.cdu",
  "name": "冷量分配单元（CDU）",
  "kind": "module",
  "what": "把设施侧（一次侧）与机柜侧（二次侧）冷却液回路隔离，并完成换热、循环、过滤和监测的设备模块。",
  "problem": "机柜需要稳定的冷却液温度、流量和压力，同时不能让设施水直接进入服务器回路。",
  "whyAI": "高密度AI机柜对持续散热和可靠性要求高，CDU是液冷系统从机柜侧接到设施侧的关键环节。",
  "analogy": "像是液冷回路的“换热站＋循环心脏”，一边连接室外冷源，一边服务机柜。",
  "aliases": ["CDU", "Coolant Distribution Unit", "冷却液分配单元"],
  "reviewStatus": "stage3a_seed",
  "evidenceIds": ["ev.gb48204.scope", "ev.vertiv.coolchip.components", "ev.vertiv.coolcenter.components", "ev.danfoss.portfolio"]
}
```

### `bomEdges` BOM语境边

`id, parentId, childId, context, function, criticality, quantity, substitutability, evidenceIds, reviewStatus`

- 语境/数量/可替代性在边上记录，因为同一种零件在不同产品中角色不同。
- `criticality`：`core / important / general / unknown`。阶段三A对“可替代性”统一保留`unknown`，不以印象代替研究。
- `quantity`允许文字语境而非伪造精确用量。

**示例：CDU循环泵在CDU中的BOM边**

```json
{
  "id": "bom.cdu.pump",
  "parentId": "module.cdu",
  "childId": "component.cdu_pump",
  "context": "CDU二次侧冷却液回路",
  "function": "提供冷却液循环所需流量与扬程。",
  "criticality": "core",
  "quantity": "因产品配置可能为单泵或双泵；具体以设计为准",
  "substitutability": "unknown",
  "evidenceIds": ["ev.vertiv.coolchip.components", "ev.vertiv.coolcenter.components", "ev.brinkmann.pumps.sealless"],
  "reviewStatus": "stage3a_seed"
}
```

### `relations` 通用多对有向关系（已定义结构）

`id, from, to, type, description, context?, evidenceIds, confidence, status`

支持类型：`classified_as, bom_uses, used_in, requires_material, made_by_process, process_uses_equipment, inspection_for, supplies, sold_to, substitutes, competes_with, depends_on, learn_next`。

阶段三A该集合为空；BOM关系暂存于`bomEdges`。阶段三B可在不改变UI节点模型的情况下加入“requires_material / made_by_process / process_uses_equipment / inspection_for”等边。

### `companies` 与 `offerings`

- 公司字段：`id, name, shortName?, region?, website?, role, reviewStatus, evidenceIds, updatedAt`。
- 供应关系：`id, companyId, nodeId, role, scope, productLine, evidenceIds, status`。
- `role`：`manufacturer / supplier / component_supplier / technology_provider / inspection_service`。
- 仅记录公开披露关系；没有检索到企业不代表不存在，**不生成市场份额排名**。

### `evidence` 与 `sources`

证据字段：`id, evidenceClass, statement, subjectIds, sourceId, locator, asOf, retrievedAt, confidence, notes?`。

五种证据类型：

| 代码 | 页面名称 | 证据强度/边界 |
|---|---|---|
| `fact_primary` | 一手事实 | 标准/官方原始文件等；当前用于GB/T 48204范围、OCP项目页范围 |
| `company_disclosure` | 企业披露 | 公司年报/手册/官网/新闻稿；未经独立核验，不等于排名 |
| `industry_estimate` | 机构/行业估计 | 研究机构/协会/媒体估计；须带日期口径；当前仅HPCwire转述行业观察 |
| `reasoned_inference` | 合理推断 | 基于已列证据的推导；在机会草案中使用 |
| `unverified_hypothesis` | 待验证假设 | 无直接证据，只用于下一步验证 |

**示例：D级机会里的一条支撑背景**

```json
{
  "id": "ev.hpcwire.rack_power",
  "evidenceClass": "industry_estimate",
  "statement": "HPCwire 报道引用行业人士观察：典型机架功率原本约2–5kW……AI场景出现约100kW机架并不罕见，功率密度提升推动液冷需求。",
  "subjectIds": ["system.ai_dc_liquid_cooling", "module.cdu"],
  "sourceId": "src.hpcwire.cooling",
  "locator": "文章正文，机架功率与散热段落",
  "asOf": "2026-03-30",
  "confidence": "medium",
  "notes": "媒体转述行业观察，不是本平台独立验证的市场测量；仅作需求驱动背景。"
}
```

来源字段：`id, title, publisher, sourceType, url, publishedAt, accessedAt, notes?`。  
`sourceType`：`official_standard / company_technical_document / company_article / company_product_page / industry_body / media_article / other`。

### `opportunities` 创业机会研究

字段：`id, title, status, isConclusion, evidenceGrade, summary, targetNodeIds, categories, customerHypothesis, questions, assumptions, nextValidation, evidenceIds, counterEvidenceIds, updatedAt`。

- 证据等级：A/B/C/D（见机会页与`ACCEPTANCE_STAGE3A`）。
- `questions`强制包含13键：
  `use, customers, whyBuy, existingSuppliers, domesticInternational, demandEvidence, supplyEvidence, barriers, resources, certifications, substitution, smallBusinessFit, entryModes`。
- 每个回答有`text + evidenceClass + evidenceIds`，可直接看出是披露、推断还是假设。
- `assumptions[]`有`text / validationMethod / status`；`nextValidation[]`是可执行下一步。
- 阶段三A唯一草案：`isConclusion=false`、`evidenceGrade=D`、8/13个回答为待验证假设，`supplyEvidence.evidenceIds=[]`。

**示例：供给证据的回答不是编造缺口**

```json
{
  "supplyEvidence": {
    "text": "未检索到可核实的交期拉长、断供、质量投诉或产能不足数据；目前不能判断供应链存在短缺或质量缺口。",
    "evidenceClass": "unverified_hypothesis",
    "evidenceIds": []
  }
}
```

### `marketSignals`

`id, nodeId, title, signalType, valueText, period, geography, evidenceIds, reviewStatus`。  
仅一条：AI机架功率密度上升推动液冷需求，来源为媒体转述行业观察；没有市场规模数字。

### `techRoutes`

`id, name, description, nodeIds, evidenceIds, status`。  
两条方向性对照：冷板式直接液冷、浸没式液冷。不是完整路线评审，更不是每一家厂商的实际配置。

### `learningPaths`

`id, title, eyebrow, description, estimatedMinutes, accent, steps[], updatedAt`。  
每步：`order, nodeId, headline, what, problem, whyAI, analogy, nextQuestion`。

- 主修路线：`path.prompt_to_power`，10站，从AI Agent→基础模型→GPU→HBM→AI服务器→液冷系统→先进封装→晶圆制造→光刻设备→半导体材料。
- 拆解路线：`path.cooling_parts`，5站，从液冷系统→CDU→泵→板换→UQD，只到关键部件入口。
- 讲解文字为编辑入门整理；关联旧节点的证据状态仍为未核验。

## 4. 旧版迁移与稳定ID

### 迁移统计（自动生成）

| 指标 | 结果 |
|---|---:|
| 旧节点 | 594（与v1完全一致） |
| 唯一稳定ID | 594 |
| 一级环节 | 5 |
| 内部节点 / 末级节点 | 145 / 449 |
| 最大深度 | 5 |
| 各层节点 | L0:1 · L1:5 · L2:24 · L3:74 · L4:293 · L5:197 |
| 旧企业线索节点 | 98（TOP3 27、代表企业71） |
| 旧技术线索 | 98 |
| 显示名重复节点 | 6（显示名允许重复，稳定ID不重复） |

原版归档SHA256：`c109b510e1c5ea29e4da9f210f2a26d943135e956cf78821b95b0b3c2466ec8d`。

### ID策略

- 根节点：`legacy.root`
- 一级：`legacy.hardware / legacy.system / legacy.software / legacy.model / legacy.application`
- 其他：`legacy.<SHA-1(full path).slice(0,10)>`；对固定路径与名称与节点顺序无关，不依赖运行时`n*`编号。
- 原运行时`n0…n593`仅作为`legacyRuntimeId`保留作核对，不用于路由、收藏、研究关系。

示例：

- AI数据中心液冷系统新节点ID：`system.ai_dc_liquid_cooling`
- CDU循环泵新节点ID：`component.cdu_pump`
- 旧版GPU：`legacy.08440500d9`（`legacyRuntimeId: n151`）
- 旧版半导体设备：`legacy.hardware.2e45137899`

### 迁移状态的硬约束

自动化测试强制：

- 594个旧节点全部`evidenceStatus='legacy_unverified'`、`knowledgeLevel='label_only'`；
- 旧企业线索98条、旧技术线索98条，`reviewStatus='legacy_unverified'`且`evidenceIds=[]`；
- 旧节点的父子关系一一对应；
- 旧企业/技术线索引用的节点ID全部存在；
- 旧节点不因UI可读性变好而升级成事实。

## 5. 校验与测试

- `knowledge.schema.json` Ajv Draft 2020-12校验通过。
- 唯一ID、悬空引用、证据主题挂接、BOM无自环、旧迁移完整性由`src/lib/validation.ts`检查。
- `npm run validate:data`输出当前全绿，详见阶段三A验收报告。
- Vitest 14项通过：schema、引用完整性、数据纪律、机会D级身份、旧迁移、搜索索引。
- Playwright：桌面全流程、生产构建全流程、390px手机10路由无横向溢出，截图与JSON结果在`docs/qa/`。

## 6. 已知边界

- 当前只是**阶段三A的最小样板与界面入口**，不是完整液冷BOM，不能据此直接制造、采购或投资。
- `relations`尚未填料；`marketSignals`仅一条且为行业观察；企业角色只是公开披露样本，不是市场排名。
- 来源多为企业官网/手册/新闻稿；部分链接在自动化请求时返回403或TLS限制，但此前通过搜索来源索引定位。后续阶段三B应逐条人工打开、摘录原文定位并做第二来源交叉核验。
