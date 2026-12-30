import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  SECTION_COLORS,
  bomChildren,
  bomParents,
  companyById,
  companyLeadByNode,
  curatedById,
  curatedMarketSignals,
  curatedNodes,
  curatedOpportunities,
  curatedTechRoutes,
  evidenceById,
  evidenceFor,
  getNodeView,
  legacyById,
  legacyChildren,
  legacyCompanyLeads,
  legacyNodes,
  legacyPath,
  legacyTechLeads,
  migrationReport,
  nodeName,
  offeringsForNode,
  opportunitiesForNode,
  routesForNode,
  relationsForNode,
  sourceById,
  stepsForNode,
  techLeadByNode,
  TYPE_COLORS,
} from '../data'
import { evidenceLabels, evidenceLabels as evidenceLabelMap, kindLabels, type EvidenceRecord, type NodeKind } from '../types'
import { useWorkspace, markLabels, type MarkStatus } from '../workspace'
import { EvidenceBadge, Icon, StatusBadge } from '../components/ui'

const SECTION_DESC: Record<string, string> = {
  'legacy.hardware': '芯片设计、半导体设备、材料、晶圆制造、先进封装与存储',
  'legacy.system': 'AI服务器、内部零部件、集群网络、数据中心基础设施',
  'legacy.software': 'AI基础软件、框架与引擎、云与算力、数据与安全、MLOps',
  'legacy.model': '通用/行业/端侧/任务模型',
  'legacy.application': 'AI Agent、行业解决方案、一体机、端侧AI应用',
}

export function MapPage() {
  const sections = legacyChildren('legacy.root')
  const [open, setOpen] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const matches = query.trim() ? legacyNodes.filter(n => n.depth > 1 && n.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 12) : []
  return (
    <div className="page-container map-page">
      <header className="page-heading map-heading">
        <div>
          <div className="eyebrow">INDUSTRY MAP · LEGACY 594</div>
          <h1>AI产业链地图</h1>
          <p className="page-lead">先看全景，再按层级往下钻。旧版594个节点无损保留；旧企业名单和旧技术摘要有明确的“未核验”身份。</p>
        </div>
        <div className="map-heading-stats">
          <div><b>{legacyNodes.length}</b><span>迁移节点</span></div>
          <div><b>{legacyCompanyLeads.length}</b><span>旧企业线索</span></div>
          <div><b>{legacyTechLeads.length}</b><span>旧技术线索</span></div>
        </div>
      </header>
      <div className="boundary-banner">
        <div className="boundary-icon"><Icon name="shield" size={21} /></div>
        <div><b>旧版保留的是“分类地图”，不是已核实知识库</b><p>节点ID已改成稳定语义ID；所有节点状态为 <code>legacy_unverified</code>。旧企业“TOP3/代表企业”与关键技术句子只能当编辑线索，未升级为事实。</p></div>
        <Link to="/methodology" className="text-link">证据口径 <Icon name="arrow" size={14} /></Link>
      </div>
      <div className="map-search-row">
        <div className="field-input"><Icon name="search" size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="在594个旧节点里快速找名称…" aria-label="筛选旧节点" /></div>
        {query && <div className="local-matches">{matches.length ? matches.map(n => <Link key={n.id} to={`/map/${encodeURIComponent(n.id)}`}>{n.name}<span>{n.sectionName?.replace(/^[一二三四五]、/, '')}</span></Link>) : <span>没有名称匹配；试试全局搜索企业或旧技术词。</span>}</div>}
      </div>
      <div className="map-layout">
        <div className="map-sections">
          {sections.map((section, si) => {
            const color = SECTION_COLORS[section.id] ?? '#27899a'
            const expanded = open === section.id
            return (
              <section key={section.id} className={`map-section ${expanded ? 'open' : ''}`} style={{ '--sec-color': color } as React.CSSProperties}>
                <button className="map-section-head" onClick={() => setOpen(expanded ? null : section.id)} aria-expanded={expanded}>
                  <span className="map-sec-num">0{si + 1}</span>
                  <span className="map-sec-main"><span className="map-sec-kicker">{['HARDWARE / UPSTREAM', 'INTEGRATION / MIDSTREAM', 'SOFTWARE STACK', 'FOUNDATION MODELS', 'APPLICATIONS'][si]}</span><strong>{section.name}</strong><small>{SECTION_DESC[section.id]}</small></span>
                  <span className="map-sec-count"><b>{section.children.length}</b><small>直接分支</small></span>
                  <span className="map-sec-toggle"><Icon name="chevron" size={18} /></span>
                </button>
                {expanded && (
                  <div className="map-section-body">
                    <div className="map-children">
                      {legacyChildren(section.id).map(child => {
                        const lead = companyLeadByNode.get(child.id)
                        return (
                          <Link key={child.id} to={`/map/${encodeURIComponent(child.id)}`} className="map-child-card">
                            <div className="map-child-top"><span className="map-child-type">{child.children.length ? `${child.children.length} 个分支` : '末级'}</span>{lead && <span className="legacy-mini-tag">旧企业线索</span>}<Icon name="arrowUp" size={14} /></div>
                            <b>{child.name}</b>
                            <small>{child.children.length ? child.children.slice(0, 3).map(id => legacyById.get(id)?.name).join(' / ') : '旧版分类末级节点'}</small>
                          </Link>
                        )
                      })}
                    </div>
                    <div className="map-section-foot"><span>展开的是直接下级 · 点击卡片进入该分支继续下钻</span><span>节点状态：未逐条核验</span></div>
                  </div>
                )}
              </section>
            )
          })}
        </div>
        <aside className="map-aside">
          <div className="aside-card">
            <div className="aside-card-kicker">MIGRATION SNAPSHOT</div>
            <h3>迁移核对</h3>
            <dl className="mini-dl"><dt>保留节点</dt><dd>{migrationReport.checks.nodesPreserved} / {migrationReport.checks.expectedNodes}</dd><dt>唯一稳定ID</dt><dd>{migrationReport.checks.uniqueStableIds}</dd><dt>最大深度</dt><dd>{migrationReport.checks.maxDepth} 层</dd><dt>内部 / 末级</dt><dd>{migrationReport.checks.internalNodes} / {migrationReport.checks.leafNodes}</dd></dl>
            <p className="aside-note">ID策略：根/一级用语义slug，其余取路径哈希前10位。旧页运行时n* ID保留为 legacyRuntimeId。</p>
          </div>
          <div className="aside-card accent">
            <div className="aside-card-kicker">NEW · STAGE 3A ENTRY</div>
            <h3>液冷最小样板入口</h3>
            <p>新增独立的来源关联数据层，用8个节点、7条BOM边演示“系统→模块→关键部件”，不是完整BOM。</p>
            <div className="aside-links">{curatedNodes.filter(n => n.id === 'system.ai_dc_liquid_cooling' || n.id === 'module.cdu').map(n => <Link key={n.id} to={`/map/${encodeURIComponent(n.id)}`}>{n.name}<Icon name="arrow" size={14} /></Link>)}<Link to="/teardown">打开BOM拆解入口<Icon name="arrow" size={14} /></Link></div>
          </div>
          <div className="aside-card muted"><div className="aside-card-kicker">READING NOTE</div><h3>为什么旧地图不直接补解释？</h3><p>解释和事实都要可追溯。阶段三A/B只给可用证据支撑的液冷样板链补了说明与来源，其余旧节点保留标签，等待逐条研究。</p></div>
        </aside>
      </div>
    </div>
  )
}

export function EvidenceList({ ids }: { ids: string[] }) {
  const entries = evidenceFor(ids)
  if (!entries.length) return <div className="empty-inline">暂无逐条证据。旧版线索不等于已经证实。</div>
  return (
    <div className="evidence-list">
      {entries.map(e => {
        const source = sourceById.get(e.sourceId)
        return (
          <article key={e.id} className="evidence-card">
            <div className="evidence-head"><EvidenceBadge value={e.evidenceClass} /><span className={`confidence conf-${e.confidence}`}>可信度 {e.confidence === 'high' ? '高' : e.confidence === 'medium' ? '中' : '低'}</span><span className="evidence-date">{e.asOf ?? '未标日期'}</span></div>
            <p>{e.statement}</p>
            {e.notes && <div className="evidence-caveat"><Icon name="info" size={13} />{e.notes}</div>}
            {source && <a href={source.url} target="_blank" rel="noreferrer" className="source-link"><span>{source.publisher}</span><b>{source.title}</b><Icon name="external" size={14} /></a>}
            <div className="evidence-foot"><code>{e.id}</code><span>定位：{e.locator}</span><span>获取：{e.retrievedAt.slice(0, 10)}</span></div>
          </article>
        )
      })}
    </div>
  )
}

export function NodePage() {
  const params = useParams()
  const id = params.nodeId ? decodeURIComponent(params.nodeId) : ''
  const { state, toggleFavorite, toggleResearch, setMark, toggleCompare } = useWorkspace()
  const [compareMsg, setCompareMsg] = useState('')
  const node = getNodeView(id)
  if (!node) return <NotFound title="没有找到这个产业节点" />
  const legacy = node.legacy
  const curated = node.curated
  const steps = stepsForNode(id)
  const favorite = state.favorites.includes(id)
  const inResearch = state.researchList.includes(id)
  const inCompare = state.compare.includes(id)
  const mark = state.marks[id] ?? ''
  const onCompare = () => { const ok = toggleCompare(id); setCompareMsg(ok ? (inCompare ? '已从对比篮移除' : '已加入对比篮') : '最多同时对比4项，请先从底部移除一项') }
  if (legacy) {
    const path = legacyPath(legacy.id).slice(1)
    const parent = legacy.parentId ? legacyById.get(legacy.parentId) : null
    const kids = legacyChildren(legacy.id)
    const companyLead = companyLeadByNode.get(legacy.id)
    const techLead = techLeadByNode.get(legacy.id)
    return (
      <div className="page-container node-page">
        <nav className="breadcrumbs"><Link to="/map">产业地图</Link>{path.map(n => <span key={n.id}><i>/</i>{n.id === legacy.id ? <b>{n.name}</b> : <Link to={`/map/${encodeURIComponent(n.id)}`}>{n.name}</Link>}</span>)}</nav>
        <div className="node-header legacy-header">
          <div><div className="eyebrow">LEGACY NODE · {legacy.legacyRuntimeId} · DEPTH {legacy.depth}</div><h1>{legacy.name}</h1><div className="node-badges"><StatusBadge legacy /><span className="soft-badge">旧ID已稳定化：{legacy.id}</span></div></div>
          <NodeToolbar {...{ favorite, inResearch, inCompare, mark, toggleFavorite:() => toggleFavorite(id), toggleResearch:() => toggleResearch(id), setMark: (s: MarkStatus|'') => setMark(id,s), onCompare }} />
        </div>
        {compareMsg && <div className="inline-toast">{compareMsg}</div>}
        <div className="node-layout">
          <div className="node-main">
            <section className="legacy-notice"><div><Icon name="info" size={20} /></div><p><b>这个节点目前只是旧版分类标签。</b>它还没有经过核验的“是什么 / 解决什么问题 / 为什么AI需要 / 产品路线 / 来源”等知识档案。下面仅保留迁移所得的分类关系与旧版编辑线索，不把线索当结论。</p></section>
            {steps.length > 0 && <section className="content-section"><div className="content-section-head"><span className="kicker">LEARN THIS NODE</span><h2>在认知路线里理解它</h2></div><div className="guide-links">{steps.map(({ path, order }) => { const st = path.steps.find(s => s.order === order)!; return <Link key={`${path.id}-${order}`} to={`/learn/${path.id}?step=${order}`} className="guide-link"><span>第 {order} 站</span><b>{st.headline}</b><small>{path.title} · {path.eyebrow}</small><Icon name="arrow" size={16} /></Link> })}</div></section>}
            {(techLead || companyLead) && <section className="content-section"><div className="content-section-head"><span className="kicker">EDITORIAL LEADS · UNVERIFIED</span><h2>旧版编辑线索 <span className="section-warn">未核验</span></h2><p>保留是为了不丢信息，不是把它们升级成事实。每条线索的 evidenceIds 都为空。</p></div>
              {techLead && <div className="legacy-lead-card"><div className="lead-head"><span className="lead-tag">旧版技术摘要</span><span>未逐条附来源</span></div><p>{techLead.text}</p></div>}
              {companyLead && <div className="legacy-lead-card"><div className="lead-head"><span className="lead-tag">旧版企业{companyLead.kind === 'top3' ? 'TOP3' : '代表企业'}线索</span><span>未逐条核验 · 不作为已证实排名</span></div><div className="lead-companies">{companyLead.companies.map(c => <span key={c}>{c}</span>)}</div>{companyLead.china?.length > 0 && <><div className="lead-sub">旧版中国代表线索</div><div className="lead-companies china">{companyLead.china.map(c => <span key={c}>{c}</span>)}</div></>}<p className="lead-note">{companyLead.note}</p></div>}
            </section>}
            <section className="content-section"><div className="content-section-head"><span className="kicker">STRUCTURE ONLY</span><h2>上下游关系</h2><p>旧版只有单父级分类关系。以下可点击继续下钻或回到所属环节。</p></div>
              <div className="relation-grid">
                <div className="relation-box"><h3>上游 / 所属</h3>{parent ? <Link className="relation-node" to={`/map/${encodeURIComponent(parent.id)}`}><Icon name="back" size={15} /><span><b>{parent.name}</b><small>父级分类</small></span></Link> : <div className="empty-inline">根节点，无父级</div>}</div>
                <div className="relation-box"><h3>下游 / 直接分支 <small>{kids.length}</small></h3>{kids.length ? <div className="child-list">{kids.map(k => <Link key={k.id} to={`/map/${encodeURIComponent(k.id)}`}><span><b>{k.name}</b><small>{k.children.length ? `${k.children.length} 个直接下级` : '末级'}</small></span><Icon name="arrow" size={15} /></Link>)}</div> : <div className="empty-inline">旧版末级节点，没有已知下级</div>}</div>
              </div>
            </section>
            <section className="content-section unfilled-section"><div className="content-section-head"><span className="kicker">EVIDENCE GAP</span><h2>要成为可信知识节点，还缺什么</h2><p>用同一张清单检查旧节点，而不是用解释文字把空白掩盖掉。</p></div><div className="gap-grid">{['这个是什么？','解决什么问题？','为什么AI需要它？','主要产品和技术路线？','上下游是谁？','谁在生产？','证据与来源？'].map((q, i) => <div key={q}><span>{String(i + 1).padStart(2, '0')}</span><b>{q}</b><em>待建档</em></div>)}</div></section>
          </div>
          <NodeAside node={node} favorite={favorite} inResearch={inResearch} inCompare={inCompare} mark={mark} toggleFavorite={() => toggleFavorite(id)} toggleResearch={() => toggleResearch(id)} setMark={(s) => setMark(id, s)} onCompare={onCompare} />
        </div>
      </div>
    )
  }
  if (!curated) return <NotFound title="没有找到这个产业节点" />
  let owner: any = curated
  const crumbNodes: any[] = []
  while (owner) { crumbNodes.unshift(owner); owner = bomParents(owner.id)[0]?.node }
  const parents = bomParents(id), kids = bomChildren(id), suppliers = offeringsForNode(id), opportunities = opportunitiesForNode(id), routes = routesForNode(id), signals = curatedMarketSignals.filter(s => s.nodeId === id), semanticLinks = relationsForNode(id)
  const color = TYPE_COLORS[curated.kind] ?? '#27899a'
  return (
    <div className="page-container node-page" style={{ '--node-accent': color } as React.CSSProperties}>
      <nav className="breadcrumbs"><Link to="/map">产业地图</Link>{crumbNodes.map((n: any) => <span key={n.id}><i>/</i>{n.id === id ? <b>{n.name}</b> : <Link to={`/map/${encodeURIComponent(n.id)}`}>{n.name}</Link>}</span>)}</nav>
      <div className="node-header">
        <div><div className="eyebrow">CURATED SAMPLE · {kindLabels[curated.kind as NodeKind].toUpperCase()}</div><h1>{curated.name}</h1><div className="node-badges"><StatusBadge review={curated.reviewStatus} /><span className="soft-badge">{kindLabels[curated.kind as NodeKind]}</span><span className="soft-badge">更新 {curated.updatedAt.slice(0, 10)}</span></div><p className="node-one-liner">{curated.what}</p></div>
        <NodeToolbar {...{ favorite, inResearch, inCompare, mark, toggleFavorite:() => toggleFavorite(id), toggleResearch:() => toggleResearch(id), setMark: (s: MarkStatus|'') => setMark(id,s), onCompare }} />
      </div>
      {compareMsg && <div className="inline-toast">{compareMsg}</div>}
      <div className="node-layout">
        <div className="node-main">
          <section className="content-section first"><div className="content-section-head"><span className="kicker">UNDERSTAND IN ONE MINUTE</span><h2>一分钟看懂</h2><p>先建立直觉，再进入部件细节。这里的解释来自阶段三A/B样板的编辑整理，具体事实由下方来源支持。</p></div>
            <div className="explain-grid">
              <div className="explain-card strong"><span>它是什么</span><p>{curated.what}</p></div>
              <div className="explain-card"><span>它解决什么问题</span><p>{curated.problem}</p></div>
              <div className="explain-card"><span>为什么AI需要它</span><p>{curated.whyAI}</p></div>
              {curated.analogy && <div className="explain-card analogy"><span>打个比方</span><p>{curated.analogy}</p></div>}
            </div>
            {curated.keyTech && <div className="tech-strip"><span>关键技术</span><p>{curated.keyTech}</p></div>}
            {curated.aliases?.length ? <div className="alias-row">别名 / 英文名：{curated.aliases.map(a => <code key={a}>{a}</code>)}</div> : null}
          </section>
          <section className="content-section"><div className="content-section-head"><span className="kicker">POSITION IN THE CHAIN</span><h2>上下游关系</h2><p>同一节点可以关联多个产品。关系的语境、功能和证据保存在边上，而不是重复造节点。</p></div>
            <div className="relation-grid">
              <div className="relation-box"><h3>上游 / 被用于 <small>{parents.length}</small></h3>{parents.length ? parents.map(({ edge, node: p }) => <Link key={edge.id} className="relation-node rich" to={`/map/${encodeURIComponent(p.id)}`}><Icon name="back" size={16} /><span><b>{p.name}</b><small>{edge.context} · {edge.function}</small></span><Icon name="arrow" size={14} /></Link>) : <div className="empty-inline">当前样板中未登记父级产品。</div>}</div>
              <div className="relation-box"><h3>下游 / 包含 <small>{kids.length}</small></h3>{kids.length ? kids.map(({ edge, node: c }) => <Link key={edge.id} className="relation-node rich" to={`/map/${encodeURIComponent(c.id)}`}><span><b>{c.name}</b><small>{edge.function}</small></span><Icon name="arrow" size={15} /></Link>) : <div className="empty-inline">阶段三B只为部分部件建立了材料、工艺、设备、检测样板关系；当前节点没有更深BOM，不表示真实产品没有下游。</div>}</div>
            </div>
            {semanticLinks.length > 0 && <div className="semantic-box"><div className="semantic-title"><span>材料 · 工艺 · 设备 · 检测关系</span><small>{semanticLinks.length} 条有来源关系边</small></div><div className="semantic-list">{semanticLinks.map(({ relation, direction, otherId, otherName, typeLabel }) => <Link key={`${relation.id}-${direction}`} to={`/map/${encodeURIComponent(otherId)}`} className="semantic-link"><span className={`rel-type rel-${relation.type}`}>{typeLabel}</span><span className="rel-arrow">{direction === 'out' ? '→' : '←'}</span><span className="rel-main"><b>{otherName}</b><small>{relation.description}</small></span><span className="rel-count"><Icon name="shield" size={12} />{relation.evidenceIds.length}</span><Icon name="arrowUp" size={14} /></Link>)}</div></div>}
            {curated.kind !== 'component' && kids.length > 0 && <Link to="/teardown" className="inline-bom-link"><Icon name="wrench" size={16} /><span><b>在BOM工作区查看这些关系</b><small>查看功能、关键性、数量语境和证据状态</small></span><Icon name="arrow" size={15} /></Link>}
          </section>
          {(suppliers.length > 0 || routes.length > 0 || signals.length > 0) && <section className="content-section"><div className="content-section-head"><span className="kicker">SOURCE-LINKED LANDSCAPE</span><h2>企业与技术线索</h2><p>这里有来源的只是“谁公开提供什么”的披露，不是市场份额排名或投资推荐。</p></div>
            {suppliers.length > 0 && <div className="supplier-list">{suppliers.map(({ offering, company }) => <Link key={offering.id} to={`/company/${encodeURIComponent(company.id)}`} className="supplier-row"><span className="supplier-logo">{company.shortName?.slice(0, 1) ?? company.name.slice(0, 1)}</span><span><b>{company.shortName ?? company.name}</b><small>{offering.productLine} · {company.region}</small></span><span className="supplier-role">{offering.role === 'manufacturer' ? '制造/产品供应商' : offering.role === 'component_supplier' ? '组件/部件供应商' : offering.role === 'inspection_service' ? '检测方案' : '供应方'}</span><Icon name="arrowUp" size={15} /></Link>)}</div>}
            {routes.length > 0 && <div className="route-list">{routes.map(r => <div className="route-card" key={r.id}><div><span className="route-pin">技术路线</span><b>{r.name}</b></div><p>{r.description}</p><Link to={`/teardown?route=${encodeURIComponent(r.id)}`} className="text-link">在拆解模式查看 <Icon name="arrow" size={14} /></Link></div>)}</div>}
            {signals.map(s => <div className="signal-card" key={s.id}><div className="signal-head"><span>需求驱动信号</span><EvidenceBadge value={evidenceById.get(s.evidenceIds[0])?.evidenceClass ?? 'unverified_hypothesis'} /></div><b>{s.title}</b><p>{s.valueText}</p><small>{s.period} · {s.geography}</small></div>)}
          </section>}
          {opportunities.length > 0 && <section className="content-section"><div className="content-section-head"><span className="kicker">VENTURE LENS</span><h2>创业机会研究</h2></div>{opportunities.map(o => <Link key={o.id} to={`/opportunities/${encodeURIComponent(o.id)}`} className="opportunity-link-card"><span className="grade grade-D">D</span><span><b>{o.title}</b><small>{o.summary}</small></span><Icon name="arrow" size={16} /></Link>)}</section>}
          <section className="content-section"><div className="content-section-head"><span className="kicker">SOURCES & EVIDENCE</span><h2>证据与来源 <small>{curated.evidenceIds.length}</small></h2><p>每条证据保留原话转述、来源、定位、日期、获取时间、证据类型与可信度。</p></div><EvidenceList ids={curated.evidenceIds} /></section>
          {steps.length > 0 && <section className="content-section"><div className="content-section-head"><span className="kicker">LEARN THIS NODE</span><h2>在认知路线中学习</h2></div><div className="guide-links">{steps.map(({ path, order }) => { const st = path.steps.find(s => s.order === order)!; return <Link key={`${path.id}-${order}`} to={`/learn/${path.id}?step=${order}`} className="guide-link"><span>第 {order} 站</span><b>{st.headline}</b><small>{path.title}</small><Icon name="arrow" size={16} /></Link> })}</div></section>}
        </div>
        <NodeAside node={node} favorite={favorite} inResearch={inResearch} inCompare={inCompare} mark={mark} toggleFavorite={() => toggleFavorite(id)} toggleResearch={() => toggleResearch(id)} setMark={(s) => setMark(id, s)} onCompare={onCompare} />
      </div>
    </div>
  )
}

function NodeToolbar({ favorite, inResearch, inCompare, mark, toggleFavorite, toggleResearch, setMark, onCompare }: { favorite: boolean; inResearch: boolean; inCompare: boolean; mark: MarkStatus | ''; toggleFavorite: () => void; toggleResearch: () => void; setMark: (s: MarkStatus | '') => void; onCompare: () => void }) {
  return (
    <div className="node-toolbar">
      <button className={`tool-btn ${favorite ? 'on' : ''}`} onClick={toggleFavorite}><Icon name="bookmark" size={16} />{favorite ? '已收藏' : '收藏'}</button>
      <button className={`tool-btn ${inResearch ? 'on' : ''}`} onClick={toggleResearch}><Icon name="book" size={16} />{inResearch ? '在研究清单' : '加入研究清单'}</button>
      <label className="tool-select"><span>标记</span><select value={mark} onChange={e => setMark(e.target.value as MarkStatus | '')} aria-label="研究标记"><option value="">未标记</option>{Object.entries(markLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <button className={`tool-btn ${inCompare ? 'on' : ''}`} onClick={onCompare}><Icon name="compare" size={16} />{inCompare ? '已进对比篮' : '加入对比'}</button>
    </div>
  )
}

function NodeAside({ node, favorite, inResearch, inCompare, mark, toggleFavorite, toggleResearch, setMark, onCompare }: { node: NonNullable<ReturnType<typeof getNodeView>>; favorite: boolean; inResearch: boolean; inCompare: boolean; mark: MarkStatus | ''; toggleFavorite: () => void; toggleResearch: () => void; setMark: (s: MarkStatus | '') => void; onCompare: () => void }) {
  return (
    <aside className="node-aside">
      <div className="aside-card sticky-card">
        <div className="aside-card-kicker">MY RESEARCH TOOLKIT</div><h3>把这一站变成自己的研究</h3>
        <div className="tool-stack">
          <button className={`tool-row ${favorite ? 'on' : ''}`} onClick={toggleFavorite}><Icon name="bookmark" size={16} /><span>{favorite ? '已收藏' : '收藏此节点'}</span></button>
          <button className={`tool-row ${inResearch ? 'on' : ''}`} onClick={toggleResearch}><Icon name="book" size={16} /><span>{inResearch ? '已在研究清单' : '加入研究清单'}</span></button>
          <button className={`tool-row ${inCompare ? 'on' : ''}`} onClick={onCompare}><Icon name="compare" size={16} /><span>{inCompare ? '移出对比篮' : '加入对比（最多4项）'}</span></button>
        </div>
        <label className="aside-mark"><span>我的研究标记</span><select value={mark} onChange={e => setMark(e.target.value as MarkStatus | '')}><option value="">未标记</option>{Object.entries(markLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <p className="local-note"><Icon name="info" size={13} />只保存在本机浏览器，不上传；可在“我的研究清单”导出/导入。</p>
      </div>
      <div className="aside-card">
        <div className="aside-card-kicker">NODE IDENTITY</div><h3>对象信息</h3>
        <dl className="mini-dl"><dt>稳定ID</dt><dd><code>{node.id}</code></dd><dt>来源</dt><dd>{node.source === 'curated' ? '阶段三A/B独立数据层' : '归档v1迁移'}</dd><dt>知识状态</dt><dd>{node.source === 'curated' ? (node.reviewStatus === 'source_linked' ? '阶段三B · 来源关联' : '阶段三A样板 · 已挂来源') : 'legacy_unverified'}</dd><dt>证据数</dt><dd>{node.evidenceIds.length}</dd></dl>
      </div>
      <div className="aside-card subtle"><div className="aside-card-kicker">BOUNDARY</div><h3>阶段三B不做什么</h3><p>仍不把液冷当完整BOM，不把单一厂商工艺当全行业路线，不把旧企业排名当已证实事实，不把创业草案当投资建议。</p><Link to="/methodology" className="text-link">看数据边界 <Icon name="arrow" size={14} /></Link></div>
    </aside>
  )
}

export function NotFound({ title = '页面不存在' }: { title?: string }) {
  return <div className="page-container not-found"><div className="eyebrow">404 / NOT FOUND</div><h1>{title}</h1><p>可以回到产业地图、认知路线或直接用 Ctrl+K 搜索。</p><div className="hero-actions"><Link to="/" className="btn btn-primary">回首页 <Icon name="arrow" size={15} /></Link><Link to="/map" className="btn btn-outline">产业地图</Link></div></div>
}
