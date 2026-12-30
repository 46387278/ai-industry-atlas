import { Link } from 'react-router-dom'
import { curatedEvidence, curatedLearningPaths, curatedOpportunities, curatedSources, legacyNodes, legacyCompanyLeads, migrationReport } from '../data'
import { useWorkspace } from '../workspace'
import { Icon } from '../components/ui'

const deepStack = [
  { n: '01', label: '你熟悉的AI应用', tag: '写作 · 客服 · 设计 · Agent', color: '#b65b80' },
  { n: '02', label: '大模型与AI算力', tag: '模型训练/推理 · GPU · HBM', color: '#7a68bd' },
  { n: '03', label: 'AI服务器与系统集成', tag: '整机 · 先进封装 · 高速互联', color: '#27857b' },
  { n: '04', label: '数据中心基础设施', tag: '液冷 · 供配电 · 光模块', color: '#218daa' },
  { n: '05', label: '晶圆制造与半导体', tag: '逻辑/存储 · 设计 · 封测', color: '#227da9' },
  { n: '06', label: '设备、材料与零部件', tag: '光刻/刻蚀/薄膜 · 特气/光刻胶 · 精密件', color: '#9a7124' },
]

export function HomePage() {
  const { state } = useWorkspace()
  const primary = curatedLearningPaths[0]
  const done = (state.completedSteps[primary.id] ?? []).length
  return (
    <div className="page-container home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <div className="eyebrow">AI INDUSTRY LEARNING & HARDWARE RESEARCH</div>
          <h1>从你熟悉的 AI，<br /><em>向下看懂整个产业</em></h1>
          <p className="hero-lead">不只讲模型和应用。用非专业人士能跟得上的方式，一路看到芯片、服务器、液冷、光通信、设备、材料和零部件；再从一条BOM找到值得验证的硬件机会。</p>
          <div className="hero-actions">
            <Link to={`/learn/${primary.id}?step=1`} className="btn btn-primary"><span>开始 10 分钟认知路线</span><Icon name="arrow" size={17} /></Link>
            <Link to="/map" className="btn btn-outline">直接看产业地图 <Icon name="layers" size={16} /></Link>
          </div>
          <div className="hero-note"><Icon name="shield" size={15} />没有技术背景也能读 · 先讲清“为什么”，再出现术语</div>
        </div>
        <div className="hero-visual" aria-label="从AI应用到硬件底层认知顺序">
          <div className="hero-visual-cap"><span>COGNITION DEPTH</span><span>向上越熟悉，向下越实体</span></div>
          <div className="depth-stack">
            {deepStack.map((s, i) => (
              <div className="depth-row" key={s.n} style={{ '--row-color': s.color } as React.CSSProperties}>
                <span className="depth-num">{s.n}</span>
                <span className="depth-dot" />
                {i < deepStack.length - 1 && <span className="depth-line" />}
                <div className="depth-text"><b>{s.label}</b><small>{s.tag}</small></div>
                {i === 0 && <span className="depth-you">你在这里</span>}
              </div>
            ))}
          </div>
          <div className="hero-visual-base"><span>应用 / 软件</span><i /><span>实体制造 / 材料</span></div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-title">
          <div><div className="eyebrow small">THREE RESEARCH MODES</div><h2>三个入口，从看懂到能判断</h2><p>不用先学完所有名词。按你的问题，从任一入口进入。</p></div>
        </div>
        <div className="mode-grid">
          <Link to="/map" className="mode-card mode-map">
            <div className="mode-top"><span className="mode-index">01</span><span className="mode-icon"><Icon name="grid" size={24} /></span></div>
            <div className="mode-kicker">PRIORITY 01 · INDUSTRY MAP</div>
            <h3>产业地图</h3>
            <p>从应用层向下逐级拆到硬件底座。594个旧版分类节点完整保留，但都明确标记“未逐条核验”，不会伪装成事实。</p>
            <div className="mode-foot"><span>{legacyNodes.length} 个旧节点 · 5 大环节</span><span className="mode-go">enter map <Icon name="arrow" size={15} /></span></div>
          </Link>
          <Link to="/teardown" className="mode-card mode-teardown">
            <div className="mode-top"><span className="mode-index">02</span><span className="mode-icon"><Icon name="network" size={24} /></span></div>
            <div className="mode-kicker">PRIORITY 02 · TEARDOWN</div>
            <h3>产品拆解</h3>
            <p>不止停在“液冷散热”。从系统看到CDU、泵、板换，再沿材料、钎焊工艺、真空炉到氦质谱检漏；每条关系都知道自己凭什么成立。</p>
            <div className="mode-foot"><span>液冷样板链 · 到材料/工艺/设备/检测</span><span className="mode-go">open BOM <Icon name="arrow" size={15} /></span></div>
          </Link>
          <Link to="/opportunities" className="mode-card mode-opportunity">
            <div className="mode-top"><span className="mode-index">03</span><span className="mode-icon"><Icon name="target" size={24} /></span></div>
            <div className="mode-kicker">PRIORITY 03 · VENTURE LENS</div>
            <h3>创业机会</h3>
            <p>热门不等于机会。把客户、采购理由、供应约束、门槛、替代与反证放进同一张研究档案；证据不足就写“待验证”。</p>
            <div className="mode-foot"><span>{curatedOpportunities.length} 份研究草案 · 0 个已证实结论</span><span className="mode-go">research lens <Icon name="arrow" size={15} /></span></div>
          </Link>
        </div>
      </section>

      <section className="home-section learn-preview">
        <div className="section-title">
          <div><div className="eyebrow small">START HERE</div><h2>先读主线，再决定往哪儿深挖</h2><p>认知路线不是另一份目录，而是把分散的产业节点串成“为什么需要它”的故事。</p></div>
          <Link to="/learn" className="text-link">查看全部认知路线 <Icon name="arrow" size={15} /></Link>
        </div>
        <div className="path-grid">
          {curatedLearningPaths.map((path, index) => {
            const completed = (state.completedSteps[path.id] ?? []).length
            const pct = Math.round(completed / path.steps.length * 100)
            return (
              <article className={`path-card ${index === 0 ? 'primary' : ''}`} key={path.id} style={{ '--path-accent': path.accent } as React.CSSProperties}>
                <div className="path-accent" />
                <div className="path-card-head"><span className="path-eyebrow">{path.eyebrow}</span><span className="path-time">{path.estimatedMinutes} min</span></div>
                <h3>{path.title}</h3>
                <p>{path.description}</p>
                <div className="path-steps-preview">{path.steps.slice(0, 5).map(s => <span key={s.order}>{String(s.order).padStart(2, '0')}</span>)}<i />{path.steps.length} 站</div>
                <div className="progress"><span style={{ width: `${pct}%` }} /></div>
                <div className="path-foot"><span>{completed}/{path.steps.length} 已读</span><Link to={`/learn/${path.id}?step=${Math.min(path.steps.length, completed + 1)}`} className="btn btn-soft btn-small">{completed ? '继续学习' : '开始学习'} <Icon name="arrow" size={14} /></Link></div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="transparency-strip">
        <div className="transparency-head"><Icon name="shield" size={20} /><div><b>这一版先解决“可信”，再解决“全”</b><span>不是把未知数据填满，而是让每条信息知道自己的证据身份。</span></div></div>
        <div className="transparency-stats">
          <div><b>{legacyNodes.length}</b><span>旧节点已稳定迁移<br />全部标记未核验</span></div>
          <div><b>{curatedEvidence.length}</b><span>阶段三B证据条目<br />逐条关联来源</span></div>
          <div><b>{curatedSources.length}</b><span>可追溯来源<br />标准/企业/行业机构/媒体</span></div>
          <div><b>{legacyCompanyLeads.length}</b><span>旧企业线索<br />注明不能当已证实排名</span></div>
        </div>
        <div className="transparency-foot"><span>迁移来源：{migrationReport.source} · 旧版公网 main {migrationReport.sourcePublicMain}</span><Link to="/methodology">查看证据分级和数据边界 <Icon name="arrow" size={14} /></Link></div>
      </section>
    </div>
  )
}
