import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  companyById,
  curatedCompanies,
  curatedEvidence,
  curatedLearningPaths,
  curatedMarketSignals,
  curatedNodes,
  curatedOpportunities,
  curatedRelations,
  curatedSources,
  curatedTechRoutes,
  evidenceById,
  evidenceFor,
  legacyById,
  legacyCompanyLeads,
  legacyNodes,
  legacyTechLeads,
  migrationReport,
  nodeName,
  offeringsForCompany,
  offeringsForNode,
  sourceById,
} from '../data'
import { evidenceLabels, kindLabels, type EvidenceClass } from '../types'
import { resolveEntity } from '../lib/search'
import { useWorkspace, markLabels, workspaceExport, type MarkStatus } from '../workspace'
import { EvidenceBadge, Icon } from '../components/ui'
import { EvidenceList, NotFound } from './MapPages'

const offeringRoles: Record<string, string> = { manufacturer: '制造/产品供应商', component_supplier: '组件/部件供应商', inspection_service: '检测方案', technology_provider: '技术方案', supplier: '供应方' }

export function CompanyPage() {
  const { id } = useParams()
  const company = id ? companyById.get(id) : undefined
  const { state, toggleFavorite, toggleResearch, toggleCompare } = useWorkspace()
  const [msg, setMsg] = useState('')
  if (!company) return <NotFound title="没有找到这家企业" />
  const offerings = offeringsForCompany(company.id)
  const favorite = state.favorites.includes(company.id), inResearch = state.researchList.includes(company.id), inCompare = state.compare.includes(company.id)
  const onCompare = () => { const ok = toggleCompare(company.id); setMsg(ok ? (inCompare ? '已移出对比篮' : '已加入对比篮') : '最多对比4项') }
  return (
    <div className="page-container company-page">
      <nav className="breadcrumbs"><Link to="/map">产业地图</Link><span><i>/</i><b>企业档案</b></span></nav>
      <header className="company-head">
        <div className="company-logo-big">{company.shortName?.slice(0, 1) ?? company.name.slice(0, 1)}</div>
        <div className="company-head-main"><div className="eyebrow">COMPANY · SOURCE-LINKED DISCLOSURE</div><h1>{company.shortName ?? company.name}</h1><p>{company.name} · {company.region} · {company.role}</p><div className="node-badges"><span className="status-badge seed"><Icon name="check" size={13} />有来源关联 · 不是排名</span>{company.website && <a href={company.website} target="_blank" rel="noreferrer" className="text-link">访问官网 <Icon name="external" size={13} /></a>}</div></div>
      </header>
      {msg && <div className="inline-toast">{msg}</div>}
      <div className="company-actions"><button className={`tool-btn ${favorite ? 'on' : ''}`} onClick={() => toggleFavorite(company.id)}><Icon name="bookmark" size={16} />{favorite ? '已收藏' : '收藏企业'}</button><button className={`tool-btn ${inResearch ? 'on' : ''}`} onClick={() => toggleResearch(company.id)}><Icon name="book" size={16} />{inResearch ? '在研究清单' : '加入研究清单'}</button><button className={`tool-btn ${inCompare ? 'on' : ''}`} onClick={onCompare}><Icon name="compare" size={16} />{inCompare ? '移出对比篮' : '加入对比'}</button></div>
      <div className="company-layout">
        <div className="company-main">
          <section className="content-section first"><div className="content-section-head"><span className="kicker">WHAT IS PUBLICLY CLAIMED</span><h2>公开产品与角色线索</h2><p>以下来自企业官网、产品手册或企业文章，只说明“它公开提供了什么”，不证明市场份额、产品质量排名或投资价值。</p></div>
            <div className="company-offerings">{offerings.map(o => <article key={o.id} className="offering-card"><div className="offering-head"><span>{offeringRoles[o.role] ?? o.role}</span><EvidenceBadge value={o.evidenceIds.map(x => evidenceById.get(x)?.evidenceClass).filter(Boolean)[0] as EvidenceClass ?? 'unverified_hypothesis'} /></div><h3>{o.productLine}</h3><Link to={`/map/${encodeURIComponent(o.nodeId)}`} className="offering-target">应用于节点：{nodeName(o.nodeId)}<Icon name="arrow" size={14} /></Link><small>{o.scope === 'global' ? '公开披露覆盖范围：全球' : '公开披露覆盖范围：中国'}</small></article>)}</div>
            {!offerings.length && <div className="empty-inline">当前还没有与节点关联的公开产品线索。</div>}
          </section>
          <section className="content-section"><div className="content-section-head"><span className="kicker">EVIDENCE</span><h2>该企业当前挂接的证据 <small>{company.evidenceIds.length}</small></h2></div><EvidenceList ids={company.evidenceIds} /></section>
        </div>
        <aside className="company-aside"><div className="aside-card"><div className="aside-card-kicker">IDENTITY</div><h3>企业信息</h3><dl className="mini-dl"><dt>公司全称</dt><dd>{company.name}</dd><dt>地区</dt><dd>{company.region}</dd><dt>角色</dt><dd>{company.role}</dd><dt>审核状态</dt><dd>{company.reviewStatus}</dd></dl></div><div className="aside-card subtle"><div className="aside-card-kicker">CAVEAT</div><h3>不是龙头企业榜</h3><p>这里只记录“公开披露供货/产品信息”的企业样本。没有检索到、未建档或没有入口，不代表市场上没有其他供应商。</p></div></aside>
      </div>
    </div>
  )
}

function ResolvedList({ ids, empty, onRemove }: { ids: string[]; empty: string; onRemove?: (id: string) => void }) {
  if (!ids.length) return <div className="workspace-empty">{empty}</div>
  return <div className="workspace-list">{ids.map(id => { const e = resolveEntity(id); if (!e) return null; return <div key={id} className="workspace-row"><span className={`ws-type ws-type-${e.type}`}>{e.type}</span><Link to={e.to} className="workspace-row-main"><b>{e.name}</b><small>{e.sub}</small></Link>{onRemove && <button className="icon-btn" onClick={() => onRemove(id)} aria-label={`移除${e.name}`}><Icon name="close" size={15} /></button>}</div> })}</div>
}

export function WorkspacePage() {
  const { state, toggleFavorite, toggleResearch, setMark, removeCompare, reset, importState } = useWorkspace()
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const marked = Object.entries(state.marks) as Array<[string, MarkStatus]>
  const download = () => { const blob = new Blob([workspaceExport(state)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = '层流-我的研究清单.json'; a.click(); URL.revokeObjectURL(url); setMessage('已导出本机研究清单 JSON') }
  const onFile = async (file: File | undefined) => { if (!file) return; const ok = importState(await file.text()); setMessage(ok ? '导入成功：已恢复本机研究清单' : '导入失败：文件不是有效的清单JSON') }
  return (
    <div className="page-container workspace-page">
      <header className="page-heading"><div className="eyebrow">LOCAL-FIRST RESEARCH WORKSPACE</div><h1>我的研究清单</h1><p className="page-lead">收藏、标记、研究清单、对比篮和学习进度只保存在本机浏览器。没有账号、不会上传，也不需要后端；可随时导出 JSON 或换浏览器导入。</p></header>
      <div className="workspace-toolbar"><button className="btn btn-outline btn-small" onClick={download}><Icon name="download" size={15} />导出研究清单</button><button className="btn btn-outline btn-small" onClick={() => fileRef.current?.click()}><Icon name="upload" size={15} />导入研究清单</button><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { void onFile(e.target.files?.[0]); e.target.value = '' }} /><button className="btn btn-ghost btn-small danger" onClick={() => { if (window.confirm('确定清空本机收藏、标记、研究清单、对比篮和学习进度吗？此操作不可撤销。')) { reset(); setMessage('已清空本机研究数据') } }}><Icon name="trash" size={15} />清空本机数据</button><span className="storage-flag"><i />localStorage · 本地优先</span></div>
      {message && <div className="inline-toast">{message}</div>}
      <div className="workspace-grid">
        <section className="workspace-card"><div className="workspace-card-head"><span className="wk-icon"><Icon name="bookmark" size={19} /></span><div><h2>收藏 <small>{state.favorites.length}</small></h2><p>值得回看的节点或企业</p></div></div><ResolvedList ids={state.favorites} empty="还没有收藏。打开任意节点或企业档案，点“收藏”。" onRemove={toggleFavorite} /></section>
        <section className="workspace-card"><span className="workspace-card-head"><span className="wk-icon"><Icon name="target" size={19} /></span><div><h2>研究清单 <small>{state.researchList.length}</small></h2><p>准备进一步核实的对象</p></div></span><ResolvedList ids={state.researchList} empty="还没有加入研究清单的对象。" onRemove={toggleResearch} /></section>
        <section className="workspace-card"><div className="workspace-card-head"><span className="wk-icon"><Icon name="spark" size={19} /></span><div><h2>研究标记 <small>{marked.length}</small></h2><p>待读 / 在读 / 重点 / 待验证</p></div></div>{marked.length ? <div className="workspace-list">{marked.map(([id, status]) => { const e = resolveEntity(id); return e ? <div key={id} className="workspace-row"><span className={`mark-pill mark-${status}`}>{markLabels[status]}</span><Link className="workspace-row-main" to={e.to}><b>{e.name}</b><small>{e.sub}</small></Link><button className="icon-btn" onClick={() => setMark(id, '')} aria-label={`清除${e.name}标记`}><Icon name="close" size={15} /></button></div> : null })}</div> : <div className="workspace-empty">还没有研究标记。可以在节点档案右上方设置。</div>}<div className="mark-legend">{Object.entries(markLabels).map(([k, v]) => <span key={k} className={`mark-pill mark-${k}`}>{v}</span>)}</div></section>
        <section className="workspace-card"><div className="workspace-card-head"><span className="wk-icon"><Icon name="compare" size={19} /></span><div><h2>对比篮 <small>{state.compare.length}/4</small></h2><p>产品、供应商、技术路线可混合对比</p></div></div><ResolvedList ids={state.compare} empty="在节点、企业或技术路线页点击“加入对比”。最多同时4项。" onRemove={removeCompare} />{state.compare.length >= 2 && <Link to="/compare" className="btn btn-primary btn-small workspace-action">打开对比表 <Icon name="arrow" size={14} /></Link>}</section>
        <section className="workspace-card wide"><div className="workspace-card-head"><span className="wk-icon"><Icon name="book" size={19} /></span><div><h2>学习进度</h2><p>每条认知路线已标记为已读的站数</p></div></div><div className="workspace-progress">{curatedLearningPaths.map(p => { const done = (state.completedSteps[p.id] ?? []).length; return <Link key={p.id} to={`/learn/${p.id}?step=1`} className="workspace-progress-row"><span><b>{p.title}</b><small>{p.eyebrow}</small></span><div className="progress"><i style={{ width: `${done / p.steps.length * 100}%`, background: p.accent }} /></div><strong>{done}/{p.steps.length}</strong><Icon name="arrow" size={15} /></Link> })}</div></section>
      </div>
      <div className="local-boundary"><Icon name="shield" size={18} /><p><b>本机优先说明：</b>这些状态只影响你本机界面，不进入产业知识数据，不会发布到公网，也不会被当作研究证据。清除浏览器站点数据会丢失它们，重要清单请导出 JSON 备份。</p></div>
    </div>
  )
}

interface CompareColumn { id: string; name: string; type: string; rows: Array<[string, string | React.ReactNode]> }

function compareColumn(id: string): CompareColumn | null {
  const base = resolveEntity(id)
  if (!base) return null
  const curated = curatedNodes.find(n => n.id === id)
  if (curated) {
    const suppliers = offeringsForNode(id)
    return { id, name: curated.name, type: '节点', rows: [
      ['类型', kindLabels[curated.kind]],
      ['是什么', curated.what],
      ['关键技术', curated.keyTech ?? '待建档'],
      ['当前核验', curated.reviewStatus === 'source_linked' ? '阶段三B · 来源关联' : '阶段三A样板 · 已挂来源'],
      ['公开供应线索', suppliers.length ? suppliers.map(({ company }) => company.shortName ?? company.name).join('、') : '当前未登记'],
      ['证据条数', `${curated.evidenceIds.length} 条（含 ${new Set(evidenceFor(curated.evidenceIds).map(e => e.evidenceClass)).size} 种证据类型）`],
    ] }
  }
  const legacy = legacyById.get(id)
  if (legacy) {
    const tech = legacyTechLeads.find(t => t.nodeId === id)
    const co = legacyCompanyLeads.find(t => t.nodeId === id)
    return { id, name: legacy.name, type: '旧节点', rows: [
      ['类型', '旧版分类节点'],
      ['是什么', '未建档。旧版只保留分类名称与层级，不能视为已核实的知识解释。'],
      ['关键技术', tech ? `旧版未核验线索：${tech.text}` : '未提供'],
      ['当前核验', 'legacy_unverified · 未逐条核验'],
      ['旧企业线索', co ? `${co.companies.join('、')}（不作为已证实排名）` : '未提供'],
      ['证据条数', '0 条'],
    ] }
  }
  const company = companyById.get(id)
  if (company) {
    return { id, name: company.shortName ?? company.name, type: '企业', rows: [
      ['类型', '企业/供应角色线索'],
      ['公司全称', company.name],
      ['地区', company.region ?? '未记录'],
      ['公开角色', company.role],
      ['产品线索', offeringsForCompany(id).map(o => o.productLine).join('；') || '当前未登记'],
      ['证据条数', `${company.evidenceIds.length} 条（企业披露为主，不是排名）`],
    ] }
  }
  const route = curatedTechRoutes.find(r => r.id === id)
  if (route) {
    return { id, name: route.name, type: '技术路线', rows: [
      ['类型', '技术路线'],
      ['核心思路', route.description],
      ['关联节点', route.nodeIds.map(nodeName).join(' → ')],
      ['当前核验', '方向性对照 · 非完整路线评审'],
      ['证据条数', `${route.evidenceIds.length} 条`],
    ] }
  }
  return null
}

export function ComparePage() {
  const { state, removeCompare, toggleCompare } = useWorkspace()
  const cols = state.compare.map(compareColumn).filter(Boolean) as CompareColumn[]
  const allRows = Array.from(new Set(cols.flatMap(c => c.rows.map(r => r[0]))))
  return (
    <div className="page-container compare-page">
      <header className="page-heading"><div className="eyebrow">COMPARISON WORKSPACE</div><h1>对比，不同语境并排看</h1><p className="page-lead">最多4项。对比不会替缺失的证据编答案：旧节点显示“未建档”，没有来源的字段显示“当前未登记”。字段并列不等于结论相同。</p></header>
      {!cols.length ? <div className="compare-empty"><Icon name="compare" size={36} /><h2>对比篮还是空的</h2><p>打开任意节点、企业或技术路线，点击“加入对比”。可以从液冷样板链开始：</p><div className="hero-actions"><Link to="/map/system.ai_dc_liquid_cooling" className="btn btn-primary btn-small">打开液冷系统</Link><Link to="/teardown" className="btn btn-outline btn-small">去BOM拆解</Link></div></div> : <>
        <div className="compare-toolbar"><span>已选 <b>{cols.length}/4</b></span><div>{cols.map(c => <button key={c.id} className="compare-chip" onClick={() => removeCompare(c.id)}>{c.name}<Icon name="close" size={12} /></button>)}</div>{cols.length < 4 && <Link to="/map" className="text-link">继续添加 <Icon name="arrow" size={14} /></Link>}</div>
        <div className="compare-scroll"><table className="compare-table"><thead><tr><th className="criterion">比较维度</th>{cols.map(c => <th key={c.id}><span className="compare-type">{c.type}</span><b>{c.name}</b><button className="icon-btn" onClick={() => removeCompare(c.id)} title="移出对比"><Icon name="close" size={14} /></button></th>)}</tr></thead><tbody>{allRows.map(row => <tr key={row}><th>{row}</th>{cols.map(c => { const val = c.rows.find(r => r[0] === row)?.[1]; return <td key={c.id}>{val ?? <span className="cell-missing">—</span>}</td> })}</tr>)}</tbody></table></div>
        <div className="compare-note"><Icon name="info" size={16} /><p>想比较的项不足两种？在对比栏里保留更多对象。混合对比时，只比较同名字段；不同对象类型的字段不会被误当成同一指标。</p></div>
      </>}
    </div>
  )
}

export function MethodologyPage() {
  return (
    <div className="page-container methodology-page">
      <header className="page-heading"><div className="eyebrow">METHODOLOGY & DATA BOUNDARY</div><h1>先标清知道什么，再谈结论</h1><p className="page-lead">一个产业研究平台最重要的不是把所有空格填满，而是让用户知道每条信息从哪里来、有多强、还缺什么。</p></header>
      <div className="method-grid">
        <section className="method-card span2"><div className="eyebrow small">EVIDENCE CLASSES</div><h2>五种证据身份，不混着写</h2><div className="evidence-legend">{Object.entries(evidenceLabels).map(([k, v]) => <div key={k}><EvidenceBadge value={k as EvidenceClass} /><p>{k === 'fact_primary' ? '官方标准、监管/机构原始文件或可直接核对的一手事实。' : k === 'company_disclosure' ? '企业官网、年报、产品手册、新闻稿等自行披露；不是独立审计或排名。' : k === 'industry_estimate' ? '研究机构、行业协会或媒体报道中的估算、预测或行业观察；必须带日期与口径。' : k === 'reasoned_inference' ? '基于已列事实做出的推断，要说明推导链条，可信度低于直接事实。' : '尚未验证的假设或待检问题。只能用于驱动下一步验证，不能当作论据。'}</p></div>)}</div></section>
        <section className="method-card span2"><div className="eyebrow small">DATA ARCHITECTURE · STAGE 3B</div><h2>独立数据层，不把知识写进JS</h2><p>界面只加载和展示下列JSON集合。当前是只读静态数据，无后端、无账号、无遥测；个人收藏与研究清单仅在本机浏览器。</p><div className="data-cards"><div><b>{legacyNodes.length}</b><span>旧节点<br /><code>legacyNodes.json</code></span></div><div><b>{legacyCompanyLeads.length}</b><span>旧企业线索<br /><code>legacyCompanyLeads.json</code></span></div><div><b>{legacyTechLeads.length}</b><span>旧技术线索<br /><code>legacyTechLeads.json</code></span></div><div><b>{curatedNodes.length}</b><span>阶段三A/B样板节点<br /><code>curated/nodes.json</code></span></div><div><b>{curatedEvidence.length}</b><span>证据<br /><code>curated/evidence.json</code></span></div><div><b>{curatedSources.length}</b><span>来源<br /><code>curated/sources.json</code></span></div><div><b>7</b><span>BOM组成边<br /><code>curated/bomEdges.json</code></span></div><div><b>{curatedRelations.length}</b><span>材料/工艺/设备/检测关系<br /><code>curated/relations.json</code></span></div><div><b>{curatedOpportunities.length}</b><span>机会草案<br /><code>curated/opportunities.json</code></span></div></div><p className="method-footnote">校验：<code>knowledge.schema.json</code>（JSON Schema）＋脚本对ID唯一性、悬空引用、证据挂接、BOM无自环、旧节点完整性逐项测试。</p></section>
        <section className="method-card"><div className="eyebrow small">LEGACY MIGRATION</div><h2>旧版节点的身份</h2><p>旧版594个节点全部保留为未核验的标签图；旧企业线索和旧技术摘要是<strong>编辑线索</strong>，evidenceIds为空，不会因为现在有漂亮UI就变成已证实事实。</p><dl className="mini-dl big"><dt>迁移节点</dt><dd>{migrationReport.checks.nodesPreserved}</dd><dt>唯一稳定ID</dt><dd>{migrationReport.checks.uniqueStableIds}</dd><dt>层级</dt><dd>{Object.entries(migrationReport.checks.levels).map(([k, v]) => `L${k}:${v}`).join(' · ')}</dd><dt>原版SHA256</dt><dd><code>{migrationReport.sourceSha256.slice(0, 16)}…</code></dd></dl></section>
        <section className="method-card"><div className="eyebrow small">STAGE 3B BOUNDARY</div><h2>现在已经有什么 / 还没有什么</h2><ul className="boundary-list"><li><b>有：</b>2条认知路线20站、594旧节点地图、液冷18个样板节点、7条BOM组成边、15条材料/工艺/设备/检测关系边、14个来源/15条证据、2份D级机会草案。</li><li><b>有：</b>板换/冷板的特定材料和工艺/设备/检测线索；全局搜索、上下游跳转、收藏/对比、本地持久化与完整测试。</li><li><b>没有：</b>完整液冷BOM、所有材料牌号/工艺参数/客户规范、任何客户订单或已证实机会、市场规模数字。</li><li><b>没有：</b>后端、账号、云同步、付费内容、股票评级。</li></ul></section>
      </div>
      <section className="sources-section"><div className="section-title"><div><div className="eyebrow small">SOURCE LIBRARY</div><h2>阶段三B来源库 <small>{curatedSources.length}</small></h2><p>链接为公开来源；部分页面会随网站改版变动。证据引用以条目中的定位与备注为准。</p></div></div><div className="source-cards">{curatedSources.map(s => <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="source-card"><span className="source-kind">{s.sourceType.replaceAll('_', ' ')}</span><b>{s.title}</b><small>{s.publisher} · {s.publishedAt ? s.publishedAt.slice(0, 10) : '未标发布日期'} · 获取 {s.accessedAt.slice(0, 10)}</small><Icon name="external" size={15} /></a>)}</div></section>
      <section className="all-evidence-section"><div className="section-title"><div><div className="eyebrow small">EVIDENCE LEDGER</div><h2>证据台账 <small>{curatedEvidence.length}</small></h2></div></div><EvidenceList ids={curatedEvidence.map(e => e.id)} /></section>
    </div>
  )
}
