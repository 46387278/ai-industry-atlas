import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { TYPE_COLORS, bomChildren, bomParents, curatedBomEdges, curatedById, curatedNodes, curatedRelations, curatedTechRoutes, evidenceFor, getNodeView, nodeName, relationsForNode } from '../data'
import { kindLabels, type BomEdge, type CuratedNode } from '../types'
import { EvidenceBadge, Icon, StatusBadge } from '../components/ui'

const criticalityLabels: Record<string, string> = { core: '核心', important: '重要', general: '一般', unknown: '待确认' }
function BomBranch({ id, depth, selected, onSelect, seen }: { id: string; depth: number; selected: string; onSelect: (id: string) => void; seen: Set<string> }) {
  const children = bomChildren(id)
  if (!children.length) return null
  return <div className="bom-children">{children.map(({ edge, node }) => {
    if (seen.has(node.id)) return null
    const nextSeen = new Set(seen).add(node.id)
    return <div key={edge.id} className={`bom-branch depth-${depth}`}>
      <button className={`bom-row ${selected === node.id ? 'selected' : ''}`} onClick={() => onSelect(node.id)} aria-pressed={selected === node.id}>
        <span className="bom-connector" />
        <span className="bom-kind-dot" style={{ background: TYPE_COLORS[node.kind] ?? '#2b8b93' }} />
        <span className="bom-row-main"><b>{node.name}</b><small>{edge.function}</small></span>
        <span className={`criticality criticality-${edge.criticality}`}>{criticalityLabels[edge.criticality]}</span>
        <span className="edge-count"><Icon name="shield" size={12} />{edge.evidenceIds.length}</span>
        <span className="bom-arrow">›</span>
      </button>
      <BomBranch id={node.id} depth={depth + 1} selected={selected} onSelect={onSelect} seen={nextSeen} />
    </div>
  })}</div>
}

export function TeardownPage() {
  const [params] = useSearchParams()
  const routeId = params.get('route')
  const [trail, setTrail] = useState<string[]>(['system.ai_dc_liquid_cooling'])
  const selected = trail[trail.length - 1]
  const goNode = (id: string) => { setTrail(t => t[t.length - 1] === id ? t : [...t, id]) }
  const goBack = () => setTrail(t => t.length > 1 ? t.slice(0, -1) : t)
  const node = curatedById.get(selected) ?? curatedNodes[0]
  const parentEdge = curatedBomEdges.find(e => e.childId === selected)
  const related = relationsForNode(selected)
  const route = curatedTechRoutes.find(r => r.id === routeId)
  return (
    <div className="page-container teardown-page">
      <header className="page-heading">
        <div className="eyebrow">PRIORITY 02 · PRODUCT & BOM TEARDOWN</div>
        <h1>产品拆解：从系统一直追问到可采购的单元</h1>
        <p className="page-lead">目标层级是：产业 → 产品 → 系统 → 子系统 → 模块 → 零部件 → 材料 → 工艺 → 生产设备 → 检测设备。同一个零件可以在多个产品语境里出现。</p>
      </header>
      <div className="scope-banner">
        <div className="scope-mark"><Icon name="info" size={21} /></div>
        <div><b>阶段三B边界：一条可追溯样板链，不是完整液冷BOM</b><p>已从8个部件节点扩展到{curatedNodes.length}个节点：新增{curatedNodes.length - 8}个材料/工艺/设备/检测节点、{curatedRelations.length}条有来源的语义关系边。仍只覆盖部分板换与冷板路线；没有来源的字段照旧留空，不把厂商选项写成全行业必须。</p></div>
        <div className="scope-badge">STAGE 3B<br /><b>TRACEABLE SLICE</b></div>
      </div>
      {route && <div className="route-focus"><span className="route-pin">正在看技术路线</span><b>{route.name}</b><p>{route.description}</p><button onClick={() => history.back()} className="text-link">返回<Icon name="back" size={13} /></button></div>}
      <div className="teardown-meta">
        <span><i className="legend-dot system" />系统</span><span><i className="legend-dot module" />模块</span><span><i className="legend-dot component" />零部件</span><span><i className="legend-dot material" />材料</span><span><i className="legend-dot process" />工艺</span><span><i className="legend-dot equipment" />设备</span><span><i className="legend-dot inspection" />检测</span><span className="teardown-meta-sep" /><span><b>{curatedNodes.length}</b> 节点</span><span><b>{curatedBomEdges.length}</b> BOM边</span><span><b>{curatedRelations.length}</b> 深层关系</span>
      </div>
      <div className="teardown-workspace">
        <section className="bom-panel">
          <div className="bom-panel-head">
            <div><span className="kicker">INTERACTIVE BOM · CLICK A ROW</span><h2>AI数据中心液冷系统 · 样板结构</h2></div>
            <span className="bom-not-full">非完整清单</span>
          </div>
          <div className="bom-tree">
            <button className={`bom-root-row ${selected === 'system.ai_dc_liquid_cooling' ? 'selected' : ''}`} onClick={() => setTrail(['system.ai_dc_liquid_cooling'])}>
              <span className="bom-root-icon"><Icon name="layers" size={23} /></span>
              <span><small>SYSTEM ROOT · {kindLabels.system}</small><b>{curatedById.get('system.ai_dc_liquid_cooling')?.name}</b><em>从热量搬运网络开始看，点击下面任意部件查看它在父级中的功能。</em></span>
              <span className="bom-root-stats"><b>{bomChildren('system.ai_dc_liquid_cooling').length}</b><small>直接组成</small></span>
            </button>
            <BomBranch id="system.ai_dc_liquid_cooling" depth={0} selected={selected} onSelect={goNode} seen={new Set(['system.ai_dc_liquid_cooling'])} />
          </div>
          <div className="bom-panel-foot"><Icon name="info" size={14} />树中同一层级的排列不代表重要性排名。点击行可看当前语境下功能、关键性、数量语境与证据。</div>
        </section>
        <aside className="bom-inspector">
          <div className="inspector-top"><span className="inspector-kind">{kindLabels[node.kind]}</span><button className="icon-btn" onClick={trail.length > 1 ? goBack : () => setTrail(['system.ai_dc_liquid_cooling'])} title={trail.length > 1 ? '返回上一个查看节点' : '回到系统根节点'}><Icon name="back" size={15} /></button></div>
          <h2>{node.name}</h2>
          <div className="inspector-status"><StatusBadge review={node.reviewStatus} /><span className="soft-badge">{node.evidenceIds.length} 条证据</span></div>
          <p className="inspector-def">{node.what}</p>
          {parentEdge ? (
            <div className="edge-detail">
              <div className="edge-parent">在 <Link to={`/map/${encodeURIComponent(parentEdge.parentId)}`}>{nodeName(parentEdge.parentId)}</Link> 中的角色</div>
              <dl>
                <dt>语境</dt><dd>{parentEdge.context}</dd>
                <dt>功能</dt><dd>{parentEdge.function}</dd>
                <dt>关键性</dt><dd><span className={`criticality criticality-${parentEdge.criticality}`}>{criticalityLabels[parentEdge.criticality]}</span></dd>
                <dt>数量语境</dt><dd>{parentEdge.quantity ?? '未知，待核实'}</dd>
                <dt>可替代性</dt><dd>{parentEdge.substitutability === 'unknown' ? '未评估，待核实' : parentEdge.substitutability}</dd>
              </dl>
              <div className="edge-evidence">{evidenceFor(parentEdge.evidenceIds).map(e => <EvidenceBadge key={e.id} value={e.evidenceClass} />)}<span>{parentEdge.evidenceIds.length} 条边证据</span></div>
            </div>
          ) : selected === 'system.ai_dc_liquid_cooling' ? <div className="root-note"><b>系统根节点</b><p>当前建立了部分直接组成与一条可追溯深层样板链。它不是每台液冷设备的固定BOM，具体配置会随产品、功率密度和冗余方案变化。点击“板式换热器”或“冷板”可继续看材料/工艺/设备/检测关系。</p></div> : <div className="root-note"><b>深层关联节点</b><p>这个节点来自材料、工艺、设备或检测关系，而不是BOM树中的直接子件。下方显示它与其他节点的有向关系与证据。</p></div>}
          <div className="inspector-links"><Link to={`/map/${encodeURIComponent(node.id)}`} className="btn btn-primary btn-small">打开完整节点档案 <Icon name="arrow" size={14} /></Link>{bomParents(node.id).length > 0 && <Link to={`/map/${encodeURIComponent(bomParents(node.id)[0].node.id)}`} className="text-link">回到父级 <Icon name="arrowUp" size={13} /></Link>}</div>
          {related.length > 0 && <div className="deep-relations"><div className="deep-relations-head"><span>材料 · 工艺 · 设备 · 检测</span><small>{related.length} 条关系</small></div>{related.map(({ relation, direction, otherId, otherName, typeLabel }) => <button key={`${relation.id}-${direction}`} className="deep-relation" onClick={() => goNode(otherId)}><div className="deep-relation-top"><span className={`rel-type rel-${relation.type}`}>{typeLabel}</span><span className="deep-direction">{direction === 'out' ? '→' : '←'}</span><b>{otherName}</b></div><p>{relation.description}</p><div className="deep-meta">{evidenceFor(relation.evidenceIds).map(e => <EvidenceBadge key={e.id} value={e.evidenceClass} short />)}<span>{relation.evidenceIds.length} 条证据</span></div></button>)}</div>}
          {related.length === 0 && <div className="next-layer"><div className="next-layer-title"><span>{selected === 'system.ai_dc_liquid_cooling' ? '深层链入口：已在部分子件建立' : '更深层线索：尚未在本样板建档'}</span><small>{selected === 'system.ai_dc_liquid_cooling' ? '从板换/冷板进入' : '不提前编造'}</small></div><div className="next-layer-grid">{['材料', '制造工艺', '生产设备', '检测设备'].map((x, i) => <div key={x}><span>{String(i + 1).padStart(2, '0')}</span><b>{x}</b><small>{selected === 'system.ai_dc_liquid_cooling' ? '见子件' : '待建档'}</small></div>)}</div></div>}
        </aside>
      </div>
      <section className="route-compare-section">
        <div className="section-title"><div><div className="eyebrow small">TECHNOLOGY ROUTES</div><h2>技术路线不是同义词</h2><p>同样叫“液冷”，冷板式直接液冷和浸没式的结构、部件与证据都不一样。以下只给方向性对照入口。</p></div></div>
        <div className="route-cards">{curatedTechRoutes.map((r, i) => <article key={r.id} className={`route-card large ${routeId === r.id ? 'focus' : ''}`}><div className="route-card-top"><span className="route-no">ROUTE {String(i + 1).padStart(2, '0')}</span><span>{r.evidenceIds.length} 条证据</span></div><h3>{r.name}</h3><p>{r.description}</p><div className="route-related">{r.nodeIds.map(id => <Link key={id} to={`/map/${encodeURIComponent(id)}`}>{nodeName(id)}</Link>)}</div><Link to={`/teardown?route=${encodeURIComponent(r.id)}`} className="text-link">聚焦此路线 <Icon name="arrow" size={14} /></Link></article>)}</div>
      </section>
      <div className="teardown-bottom-note"><Icon name="book" size={17} /><p><b>读法建议：</b>先走认知路线理解“为什么液冷需要这些部件”，再回到这里逐个点开。不要从零件名开始背，而要从“热量如何流动、每个部件在其中做什么”开始理解。</p><Link to="/learn/path.cooling_parts?step=1" className="text-link">带着问题学这条路线 <Icon name="arrow" size={14} /></Link></div>
    </div>
  )
}
