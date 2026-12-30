import { Link, useParams } from 'react-router-dom'
import { curatedOpportunities, evidenceFor, nodeName, opportunitiesForNode } from '../data'
import { evidenceLabels, questionLabels, type EvidenceClass, type Opportunity, type OpportunityQuestionKey } from '../types'
import { EvidenceBadge, Icon } from '../components/ui'
import { EvidenceList, NotFound } from './MapPages'

const grades = [
  ['A', '多源交叉 + 直接验证', '至少多个一手/独立来源一致，并有订单、试用或审厂等直接证据。当前没有。'],
  ['B', '较强证据 + 初步验证', '关键事实有一手来源，且有初步客户访谈或样品结果，仍需扩大样本。当前没有。'],
  ['C', '已有线索，关键项待证', '存在公开来源线索，但客户、需求、供应、成本或门槛中任意关键项尚未验证。'],
  ['D', '以假设为主，禁止当结论', '主要靠待验证假设；只能用于提出研究问题，不能作为投资或立项依据。'],
]

const categories = ['大型资本密集型', '中型专业制造', '小型精密加工', '专业零部件配套', '材料及工艺创新', '检测、维修和技术服务']

export function OpportunityListPage() {
  return (
    <div className="page-container opportunity-page">
      <header className="page-heading opportunity-heading">
        <div className="eyebrow">PRIORITY 03 · HARDWARE VENTURE RESEARCH</div>
        <h1>热门不等于创业机会</h1>
        <p className="page-lead">这里不是推荐项目清单，也不是股票研究。每个机会都必须先回答客户是谁、为什么买、现有供应商如何、供应是否有可验证缺口、自己有没有能力和资质切进去。</p>
      </header>
      <div className="opportunity-principles">
        <div><span className="principle-icon"><Icon name="target" size={21} /></span><b>从具体节点开始</b><p>机会必须落到一个产品、零部件、材料、工艺或设备，而不是“AI很热”这种口号。</p></div>
        <div><span className="principle-icon"><Icon name="shield" size={21} /></span><b>证据不足就写假设</b><p>客户询价、订单、交期、质量记录都比市场传闻重要。没有数据就保留空白和验证任务。</p></div>
        <div><span className="principle-icon"><Icon name="wrench" size={21} /></span><b>小公司也有不同入口</b><p>不只看“造整机”。精密加工、专业零件、耗材、检测服务、维修配套是不同的机会类型。</p></div>
      </div>
      <div className="opportunity-list-head"><div><span className="eyebrow small">RESEARCH DOSSIERS</span><h2>研究草案 <small>{curatedOpportunities.length}</small></h2></div><div className="opportunity-disclaimer"><Icon name="info" size={15} />0 个已证实结论。草案不能当投资建议。</div></div>
      <div className="opportunity-grid">
        {curatedOpportunities.map(o => (
          <article key={o.id} className="opportunity-card">
            <div className="opportunity-card-top"><div className={`grade-stamp grade-${o.evidenceGrade}`}><b>{o.evidenceGrade}</b><span>证据等级</span></div><div className="opportunity-status"><span className="dot-warn" />研究草案 · 非结论</div></div>
            <div className="opportunity-cats">{o.categories.map(c => <span key={c}>{c}</span>)}</div>
            <h2>{o.title}</h2>
            <p>{o.summary}</p>
            <div className="opportunity-target"><span>研究对象</span>{o.targetNodeIds.map(id => <Link key={id} to={`/map/${encodeURIComponent(id)}`}>{nodeName(id)}<Icon name="arrowUp" size={13} /></Link>)}</div>
            <div className="opportunity-stats"><div><b>{o.assumptions.filter(a => a.status === 'unverified').length}</b><span>待验证假设</span></div><div><b>{o.evidenceIds.length}</b><span>关联证据</span></div><div><b>{o.nextValidation.length}</b><span>下一步行动</span></div></div>
            <Link to={`/opportunities/${encodeURIComponent(o.id)}`} className="btn btn-primary opportunity-open">打开完整研究档案 <Icon name="arrow" size={15} /></Link>
          </article>
        ))}
        <div className="opportunity-coming">
          <div className="coming-icon"><Icon name="plus" size={26} /></div>
          <div className="eyebrow small">NEXT · STAGE 3B</div><h2>更多机会，从真实证据开始长出来</h2>
          <p>阶段三B把样板链延伸到材料、钎焊工艺、真空炉和氦检，由此形成第二份制造/检测服务草案。两份都是D级：只说明“值得去验证什么”，不说明项目能做。</p>
          <Link to="/teardown" className="text-link">先看液冷拆解入口 <Icon name="arrow" size={14} /></Link>
        </div>
      </div>
      <section className="grade-section">
        <div className="section-title"><div><div className="eyebrow small">EVIDENCE GRADES</div><h2>先看证据等级，再看故事</h2><p>等级不是给项目“打分推荐”，而是提醒：这份档案能支持多重的决定？</p></div></div>
        <div className="grade-grid">{grades.map(([g, title, desc]) => <div key={g} className={`grade-card grade-card-${g}`}><span className="grade big-grade">{g}</span><div><b>{title}</b><p>{desc}</p></div></div>)}</div>
      </section>
      <section className="categories-section"><div className="section-title"><div><div className="eyebrow small">SIX ENTRY TYPES</div><h2>不是只有“重资产建厂”才叫机会</h2></div></div><div className="category-strip">{categories.map((c, i) => <span key={c}><i>{String(i + 1).padStart(2, '0')}</i>{c}</span>)}</div></section>
    </div>
  )
}

const questionOrder: OpportunityQuestionKey[] = ['use', 'customers', 'whyBuy', 'existingSuppliers', 'domesticInternational', 'demandEvidence', 'supplyEvidence', 'barriers', 'resources', 'certifications', 'substitution', 'smallBusinessFit', 'entryModes']

export function OpportunityDetailPage() {
  const { id } = useParams()
  const o = curatedOpportunities.find(x => x.id === id)
  if (!o) return <NotFound title="没有找到这个研究档案" />
  return <OpportunityDetail o={o} />
}

function OpportunityDetail({ o }: { o: Opportunity }) {
  return (
    <div className="page-container opportunity-detail-page">
      <nav className="breadcrumbs"><Link to="/opportunities">创业机会</Link><span><i>/</i><b>研究草案</b></span></nav>
      <div className="opportunity-detail-head">
        <div className="opportunity-detail-title"><div className="eyebrow">VENTURE RESEARCH DOSSIER · DRAFT</div><div className="status-row"><span className="not-conclusion"><Icon name="info" size={15} />研究草案 · 不是结论 · 不构成投资建议</span></div><h1>{o.title}</h1><p>{o.summary}</p></div>
        <div className={`grade-stamp large grade-${o.evidenceGrade}`}><b>{o.evidenceGrade}</b><span>证据等级</span><small>以假设为主</small></div>
      </div>
      <div className="opportunity-detail-layout">
        <div className="opportunity-main">
          <section className="draft-warning"><span><Icon name="info" size={20} /></span><p><b>为什么它不是创业建议？</b> 这份档案只有部分技术或行业背景证据，尚未证明客户愿意采购、存在可外发的市场缺口、订单规模、利润或小企业可进入。下面逐项区分披露背景、合理推断与待验证假设，不能把“有工序/有设备”当成“有生意”。</p></section>
          <section className="content-section first"><div className="content-section-head"><span className="kicker">13 QUESTIONS · ONE DOSSIER</span><h2>机会研究十三章</h2><p>不按“市场很大、增长很快”的模板写。每一问都标出证据身份；没有证据就诚实写成待验证。</p></div>
            <div className="question-list">{questionOrder.map((key, i) => { const a = o.questions[key]; return <article key={key} className={`question-card evidence-border-${a.evidenceClass}`}><div className="question-no">{String(i + 1).padStart(2, '0')}</div><div className="question-body"><div className="question-head"><h3>{questionLabels[key]}</h3><EvidenceBadge value={a.evidenceClass as EvidenceClass} /><span className="q-evidence-count">{a.evidenceIds.length ? `${a.evidenceIds.length} 条证据` : '无直接证据'}</span></div><p>{a.text}</p></div></article> })}</div>
          </section>
          <section className="content-section"><div className="content-section-head"><span className="kicker">ASSUMPTIONS TO TEST</span><h2>必须验证的核心假设 <small>{o.assumptions.length}</small></h2><p>这些是当前研究的“赌注”。在完成验证前，不应把它们写进商业计划当作事实。</p></div><div className="assumption-list">{o.assumptions.map((a, i) => <div key={a.id} className="assumption-row"><span className="assumption-no">H{i + 1}</span><div><b>{a.text}</b><p><span>怎么验证</span>{a.validationMethod}</p></div><span className="unverified-tag">待验证</span></div>)}</div></section>
          <section className="content-section"><div className="content-section-head"><span className="kicker">NEXT VALIDATION SPRINT</span><h2>下一步，不先投钱，先拿证据</h2></div><ol className="validation-actions">{o.nextValidation.map((t, i) => <li key={t}><span>{String(i + 1).padStart(2, '0')}</span><p>{t}</p></li>)}</ol></section>
          <section className="content-section"><div className="content-section-head"><span className="kicker">SUPPORTING EVIDENCE</span><h2>当前挂接的证据 <small>{o.evidenceIds.length}</small></h2><p>这些证据只支持其对应陈述，不自动支持机会成立。</p></div><EvidenceList ids={o.evidenceIds} /></section>
          <section className="content-section counter-section"><div className="content-section-head"><span className="kicker">COUNTER-EVIDENCE</span><h2>反方证据 <small>{o.counterEvidenceIds.length}</small></h2></div><div className="counter-empty"><Icon name="search" size={21} /><div><b>当前没有登记反方证据，不代表负面证据不存在。</b><p>下一步应主动查：客户自制比例、降价/年降、现有供应商锁单、技术替代、认证周期、失败案例与库存。找不到负面证据往往说明搜索还不够。</p></div></div></section>
        </div>
        <aside className="opportunity-aside">
          <div className="aside-card sticky-card"><div className="aside-card-kicker">TARGET & CATEGORY</div><h3>研究对象</h3>{o.targetNodeIds.map(id => <Link key={id} to={`/map/${encodeURIComponent(id)}`} className="target-node-link"><span>{nodeName(id)}</span><Icon name="arrowUp" size={15} /></Link>)}<div className="opportunity-cats vertical">{o.categories.map(c => <span key={c}>{c}</span>)}</div><Link to={`/map/${encodeURIComponent(o.targetNodeIds[0])}`} className="btn btn-outline btn-small full">回到目标节点查来源 <Icon name="arrow" size={14} /></Link></div>
          <div className="aside-card"><div className="aside-card-kicker">HOW TO READ THIS GRADE</div><h3>D = 假设阶段</h3><p>它表示“有值得研究的问题”，不表示“项目靠谱”。等级越低，越应该把预算花在访谈、图纸、样品和客户验证上。</p></div>
          <div className="aside-card subtle"><div className="aside-card-kicker">EVIDENCE IS NOT A SCORE</div><h3>股票价值 ≠ 实体创业机会</h3><p>一家公司市值高、股价涨，不代表一个小团队能在同一环节做制造、零部件或服务。客户、认证、良率与成本要单独验证。</p></div>
        </aside>
      </div>
    </div>
  )
}
