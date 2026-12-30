# 阶段三A/B 数据模型与示例

## 1. 设计原则

1. **知识与界面分离**：React组件不保存产业事实，只加载、校验、查询、展示`data/`中的JSON。
2. **多对多不是树**：旧版594节点是标签树；新样板用`bomEdges`表示BOM组成语境，用`relations`表示材料、工艺、设备、检测等多向关系。
3. **证据分级**：引用证据的数据条目带证据ID；证据指向来源、定位、日期与可信度。
4. **旧数据不升级**：旧节点仍是`legacy_unverified`；旧企业/旧技术摘要为编辑线索，`evidenceIds=[]`。
5. **阶段三B仍是样板链**：18节点、15条语义关系，仅覆盖板换/冷板部分公开材料、工艺、设备、检测线索，不是完整行业BOM，也不代表每一家厂商/每一种产品。
6. **本机优先**：收藏、标记、研究清单、对比、学习进度只在浏览器`localStorage`，可导入导出JSON；无后端/账号/遥测。

## 2. 数据集合与数量（阶段三B）

| 文件 | 集合 | 数量 | 说明 |
|---|---|---:|---|
| `data/schema/knowledge.schema.json` | JSON Schema | 1 | Draft 2020-12；校验13个集合的结构、必填字段与枚举 |
| `data/curated/nodes.json` | 新样板节点 | 18 | 系统1、模块1、零部件6、材料3、工艺4、设备2、检测1 |
| `data/curated/bomEdges.json` | BOM组成语境边 | 7 | 系统→CDU/冷板/Manifold/UQD；CDU→泵/板换/过滤器 |
| `data/curated/relations.json` | 通用有向语义关系 | 15 | 需要材料、制造工艺、使用设备、检测对象等 |
| `data/curated/companies.json` | 企业 | 9 | 公开披露的供应/产品角色样本；不是市场排名 |
| `data/curated/offerings.json` | 企业—节点供应线索 | 8 | 每条挂证据 |
| `data/curated/techRoutes.json` | 技术路线 | 2 | 冷板式直接液冷、浸没式液冷；方向性对照 |
| `data/curated/marketSignals.json` | 需求信号 | 1 | 仅一条媒体转述的行业观察，标`industry_estimate` |
| `data/curated/evidence.json` | 证据 | 15 | 类型、陈述、主题节点、来源、定位、日期、可信度、限定备注 |
| `data/curated/sources.json` | 来源 | 14 | 官方标准、企业技术文档/文章/产品页、行业组织、媒体 |
| `data/curated/opportunities.json` | 创业机会草案 | 2 | 两份均为D级、非结论；各13问 |
| `data/curated/learningPaths.json` | 认知路线 | 2条 / 20站 | 主修10站 + 液冷深拆10站 |
| `data/legacy/legacyNodes.json` | 旧版节点 | 594 | 全部`legacy_unverified`、`label_only` |
| `data/legacy/legacyCompanyLeads.json` | 旧企业线索 | 98 | TOP3 27、代表71；无证据，非事实排名 |
| `data/legacy/legacyTechLeads.json` | 旧技术线索 | 98 | 无逐条来源，仅编辑线索 |
| `data/legacy/migration-report.json` | 迁移统计 | 1 | 哈希、节点数、层级、唯一ID等自动生成 |

阶段三B相对3A新增：3个材料、4个工艺、2个设备、1个检测节点（共10个）；15条`relations`关系边；2家公司（CONSARC、中科科仪）、2条供应线索；3个来源、3条证据；第二条认知路线从5站扩到10站；新增第二份D级机会草案。

## 3. 实体字段

### `nodes` 产业/产品节点

`id, name, kind, what, problem, whyAI, analogy?, keyTech?, aliases?, tags?, maturity?, reviewStatus, evidenceIds, updatedAt`

- `kind`：`industry / application / scenario / product / system / subsystem / module / component / material / process / equipment / inspection`。
- `reviewStatus`：原3A节点`stage3a_seed`；3B新增节点`source_linked`；绝不用于旧594节点（它们单独在`legacyNodes.json`，为`legacy_unverified`）。
- 所有18个节点都有四段入门解释（是什么/问题/为什么AI/类比）、关键技术及至少一条证据引用。

**工艺节点示例：真空钎焊**

```json
{
  "id": "process.vacuum_brazing",
  "name": "真空钎焊",
  "kind": "process",
  "what": "把装配好的金属件和钎料放入抽真空的炉内加热，让钎料熔化润湿连接面，在较少氧化的环境中形成冶金结合。",
  "problem": "薄壁、多流道和许多接点需要同时连接，还要控制氧化、夹杂、变形和微泄漏。",
  "whyAI": "公开厂商资料显示真空钎焊可用于钎焊板式换热器和铜微通道冷板，这关系到液冷部件制造的一致性与密封性。",
  "reviewStatus": "source_linked",
  "evidenceIds": ["ev.vertiv.coolcenter.brazing", "ev.vertiv.tcs.material_weld", "ev.lucas.brazing.coldplate"]
}
```

### `bomEdges` BOM组成语境边

`id, parentId, childId, context, function, criticality, quantity, substitutability, evidenceIds, reviewStatus`

例如`bom.cdu.pump`表示“在CDU二次侧回路中，泵提供循环流量/扬程，关键性core，证据3条”；`quantity`只写配置语境，不伪造精准单机用量。

### `relations` 通用多对有向关系

`id, from, to, type, description, context?, evidenceIds, confidence, status`

支持类型：`classified_as, bom_uses, used_in, requires_material, made_by_process, process_uses_equipment, inspection_for, supplies, sold_to, substitutes, competes_with, depends_on, learn_next`。

阶段三B实际使用的关系：

| 起点 → 终点 | 类型 | 含义示例 | 关键限定 |
|---|---|---|---|
| 冷板 → 铜 | `requires_material` | 铜质微通道冷板基材/结构 | 铜牌号依设计 |
| 冷板 → 真空钎焊/可控气氛钎焊/搅拌摩擦焊/CNC | `made_by_process` | 不同制造路线选项 | 厂商/设计选项，不代表所有冷板 |
| 板换 → 不锈钢板片、纯铜钎料 | `requires_material` | Vertiv特定钎焊板换示例 | 厂商特定，不概括全部板换 |
| 板换 → 真空钎焊 | `made_by_process` | 其板换在真空炉中制成 | 公司资料 |
| 真空钎焊 → 纯铜钎料 | `requires_material` | 钎焊连接用填充金属 | 具体牌号随工艺确认 |
| 真空钎焊 → 真空钎焊炉 | `process_uses_equipment` | 工艺需要炉体设备 | 非所有炉型适配全部材料/工件 |
| 氦质谱检漏 → 氦质谱检漏仪/检漏设备 | `process_uses_equipment` | 检测方法使用仪器/设备 | 灵敏度/节拍需核验 |
| 氦质谱检漏 → 冷板/Manifold/UQD/CDU | `inspection_for` | 检测对象 | 来自检测方案厂商披露；部分confidence=low |

**关系示例**

```json
{
  "id": "rel.plate_hx.vacuum_brazing",
  "from": "component.cdu_plate_heat_exchanger",
  "to": "process.vacuum_brazing",
  "type": "made_by_process",
  "description": "Vertiv CoolCenter资料明确其钎焊式板换在真空钎焊炉中制成；部署指南也列真空钎焊为可接受焊法（需满足洁净度等要求）。",
  "context": "该厂商特定产品资料",
  "evidenceIds": ["ev.vertiv.coolcenter.brazing", "ev.vertiv.tcs.material_weld"],
  "confidence": "medium",
  "status": "source_linked"
}
```

界面会把`from===当前节点`显示为出向`→`，`to===当前节点`显示入向`←`；关系在节点详情和BOM工作台均可点击跳转。同一节点可做多条入/出边，不是单树父子。

### `companies` 与 `offerings`

- 公司：`id, name, shortName?, region?, website?, role, reviewStatus, evidenceIds, updatedAt`。9家公司。
- 供应线索：`id, companyId, nodeId, role, scope, productLine, evidenceIds, status`。`role`：`manufacturer / supplier / component_supplier / technology_provider / inspection_service`；`scope`：`global / China / unknown`。
- 3B新增：CONSARC（真空钎焊炉）、中科科仪KYKY（氦质谱检漏仪/检漏设备）。它们与已有Vertiv、Danfoss、Stäubli、Wieland、Brinkmann、皖仪科技、Lucas Milhaupt并列；这是公开样本，不是榜单。

### `evidence` 与 `sources`

证据：`id, evidenceClass, statement, subjectIds, sourceId, locator, asOf, retrievedAt, confidence, notes?`。  
来源：`id, title, publisher, sourceType, url, publishedAt, accessedAt, notes?`。

| 证据类型 | 含义 |
|---|---|
| `fact_primary` | 标准/官方原始文件范围等一手事实 |
| `company_disclosure` | 公司年报、手册、官网、新闻稿等自行披露；不是独立审计或排名 |
| `industry_estimate` | 研究机构/协会/媒体的估计或行业观察 |
| `reasoned_inference` | 基于已列证据的推断 |
| `unverified_hypothesis` | 待验证假设，无直接证据 |

**3B新增证据与限定**

- `ev.vertiv.tcs.material_weld`：Vertiv单相技术冷却系统部署指南（SL-800562）第5.3/5.4节摘要：真空钎焊为可接受焊法（需无氧化物、超高洁净度）；不锈钢304L/316L或更高为优先。`confidence=medium`，`notes`明确“依据公开搜索索引摘要，PDF全文尚未人工逐字核对”。
- `ev.consarc.vab_furnace`：CONSARC真空铝钎焊炉产品手册，用于高真空无助焊剂钎焊，如换热器/流体冷却器。公司宣传资料；`notes`明确不能概括所有炉型，也不自动证明适配铜/不锈钢。
- `ev.kyky.leak_detectors`：中科科仪公司新闻，E-13系列氦质谱检漏仪/定制设备可用于服务器液冷模组、冷板、浸没式、连接器及热管真空检漏。企业披露；具体型号性能待核实。

所有`subjectIds`与节点`evidenceIds`由校验器检查双向一致。

### `opportunities` 创业机会研究

`id, title, status, isConclusion, evidenceGrade, summary, targetNodeIds, categories, customerHypothesis, questions[13], assumptions[], nextValidation[], evidenceIds[], counterEvidenceIds[], updatedAt`

两份草案均`status=draft_hypothesis`、`isConclusion=false`、`evidenceGrade=D`。13问固定键：`use, customers, whyBuy, existingSuppliers, domesticInternational, demandEvidence, supplyEvidence, barriers, resources, certifications, substitution, smallBusinessFit, entryModes`。每个答案带`evidenceClass/evidenceIds`。

| 草案 | 目标节点 | 结论边界 |
|---|---|---|
| `opp.cdu_pump_components.draft` | CDU循环泵 | 无零件外购、短缺、客户订单证据；8/13回答为待验证假设 |
| `opp.liquid_cooling_brazing_leak_service.draft` | 真空钎焊、氦质谱检漏 | 有工艺/材料/设备/检测存在线索，但无外包意愿、竞争、成本、订单证据；6/13回答为待验证假设 |

D级草案只能驱动客户访谈、样件、报价、产能利用率等验证，不能作为投资建议；股票投资价值不等于实体创业机会。

### `learningPaths`

每步`order,nodeId,headline,what,problem,whyAI,analogy,nextQuestion`。

- `path.prompt_to_power`：10站，AI Agent→通用大模型→GPU→HBM→AI服务器→液冷系统→先进封装→晶圆制造→光刻→半导体材料。
- `path.cooling_parts`：10站，液冷系统→CDU→循环泵→板换→UQD→不锈钢板片→纯铜钎料→真空钎焊→真空钎焊炉→氦质谱检漏。

讲解是编辑整理的入门内容；旧节点解释不等于证实其产业事实。

## 4. 旧版迁移与稳定ID

| 指标 | 结果 |
|---|---:|
| 旧节点 | 594（完全保留） |
| 唯一稳定ID | 594 |
| 一级环节 | 5 |
| 内部/末级节点 | 145 / 449 |
| 最大深度 | 5 |
| 各层 | L0:1 · L1:5 · L2:24 · L3:74 · L4:293 · L5:197 |
| 旧企业线索 | 98（TOP3 27、代表71） |
| 旧技术线索 | 98 |
| 原版SHA256 | `c109b510e1c5ea29e4da9f210f2a26d943135e956cf78821b95b0b3c2466ec8d` |

ID策略：根/一级用语义slug（`legacy.hardware`等）；其他取`SHA-1(full path).slice(0,10)`，例如`legacy.hardware.2e45137899`、旧GPU `legacy.08440500d9`。旧运行时`n0…n593`仅保存为`legacyRuntimeId`，不再用于路由/收藏/研究关系。旧节点全部`legacy_unverified+label_only`；旧线索`evidenceIds=[]`，界面明确“未核验”。

## 5. 校验与测试

- `knowledge.schema.json` Ajv校验：通过。
- 唯一ID、悬空引用、证据主题双向挂接、BOM无自环、旧迁移完整性：`src/lib/validation.ts`。
- Vitest 16项通过（stage3B数据计数、关系证据语境、D级机会边界、旧迁移和搜索）。
- Playwright：生产构建和开发版完整流程、移动端14个路由无横向溢出。
- 所有来源链接检查与人工核验待办见`ACCEPTANCE_STAGE3B.md`。

## 6. 已知边界

- 仍非完整液冷BOM：泵的轴/叶轮/机械密封/电机、阀门、密封件、传感器、管路材料等尚未深拆；本阶段只在公开资料较多的板换/冷板制造和检测方向建立了有限关系。
- 工艺路线并非行业统一：真空钎焊、可控气氛钎焊、搅拌摩擦焊、CNC等是可选项；数据已在`context`/`description`中限定。
- 企业披露不等于独立事实；搜索索引摘要尚未逐字核对原PDF；没有采购量、价格、良率、交期或客户访谈数据。
