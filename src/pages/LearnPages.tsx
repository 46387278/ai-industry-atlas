import { useEffect } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { curatedLearningPaths, nodeName, getNodeView } from '../data'
import { useWorkspace } from '../workspace'
import { Icon } from '../components/ui'

export function LearnPage() {
  const { state } = useWorkspace()
  return (
    <div className="page-container learn-page">
      <header className="page-heading narrative">
        <div className="eyebrow">PRIORITY 01 · INDUSTRY COGNITION</div>
        <h1>先看懂，再谈机会</h1>
        <p className="page-lead">这不是专业名词词典。每一站先回答“它是什么、解决什么问题、为什么AI需要它”，再用一个生活类比帮你把它放进整体图景里。</p>
        <div className="reading-rules">
          <div><span>01</span><b>按顺序读</b><p>路线按“从你熟悉的，到你不熟悉的”排列；先建立因果链，不必一开始就背参数。</p></div>
          <div><span>02</span><b>只带走一个问题</b><p>每站结尾只留下一个向下追问的问题。答不上来时，那个问题就是下一步应学的知识。</p></div>
          <div><span>03</span><b>随时看真实档案</b><p>讲解与数据分开：带你看懂是编辑解读，某个零件/企业的具体结论必须回节点档案看证据。</p></div>
        </div>
      </header>
      <div className="learning-path-list">
        {curatedLearningPaths.map((path, index) => {
          const completed = (state.completedSteps[path.id] ?? []).length
          const pct = Math.round(completed / path.steps.length * 100)
          return (
            <article key={path.id} className="learning-card" style={{ '--path-accent': path.accent } as React.CSSProperties}>
              <div className="learning-card-number">{String(index + 1).padStart(2, '0')}</div>
              <div className="learning-card-main">
                <div className="path-eyebrow">{path.eyebrow} · {path.estimatedMinutes}分钟</div>
                <h2>{path.title}</h2>
                <p>{path.description}</p>
                <div className="learning-outline">{path.steps.map(s => <span key={s.order} title={s.headline}>{String(s.order).padStart(2, '0')} {nodeName(s.nodeId)}</span>)}</div>
                <div className="learning-card-foot">
                  <div className="progress-line"><div className="progress"><span style={{ width: `${pct}%` }} /></div><small>{completed}/{path.steps.length} 站已读</small></div>
                  <Link to={`/learn/${path.id}?step=${Math.min(path.steps.length, completed + 1)}`} className="btn btn-primary btn-small">{completed ? '继续这条路线' : '从第1站开始'} <Icon name="arrow" size={15} /></Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <div className="learn-conversion">
        <div><span className="eyebrow small">接下来</span><h2>看懂之后，把镜头对准一个具体产品</h2><p>认知路线解决“它怎样串起来”；产品拆解解决“这个东西由什么组成、为什么需要这些零部件”。</p></div>
        <Link to="/teardown" className="btn btn-outline">进入液冷BOM入口 <Icon name="wrench" size={16} /></Link>
      </div>
    </div>
  )
}

const fieldMeta = [
  ['what', '它是什么？', '先用日常语言给一个不绕弯的定义。', 'bulb'],
  ['problem', '解决什么问题？', '没有它，哪个具体麻烦会卡住？', 'wrench'],
  ['whyAI', '为什么AI需要它？', '它怎样被AI算力、训练或推理需求拉动？', 'spark'],
  ['analogy', '打个比方', '先抓住直觉，再去记真正术语。', 'book'],
] as const

export function LearningPathPage() {
  const { pathId } = useParams()
  const [params] = useSearchParams()
  const { toggleStep, isStepDone } = useWorkspace()
  const path = curatedLearningPaths.find(p => p.id === pathId)
  const requested = Number(params.get('step') ?? 1)
  const current = Number.isFinite(requested) ? Math.max(1, Math.min(path?.steps.length ?? 1, Math.floor(requested))) : 1
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [pathId, current])
  if (!path) return <Navigate to="/learn" replace />
  const step = path.steps.find(s => s.order === current) ?? path.steps[0]
  const node = getNodeView(step.nodeId)
  const done = isStepDone(path.id, step.order)
  const nextUrl = `/learn/${path.id}?step=${Math.min(path.steps.length, step.order + 1)}`
  const prevUrl = `/learn/${path.id}?step=${Math.max(1, step.order - 1)}`
  const completedCount = path.steps.filter(s => isStepDone(path.id, s.order)).length
  return (
    <div className="page-container path-page">
      <div className="path-topline">
        <Link to="/learn" className="back-link"><Icon name="back" size={15} />全部认知路线</Link>
        <div className="path-progress-top"><span>已读 {completedCount}/{path.steps.length}</span><div className="progress"><span style={{ width: `${completedCount / path.steps.length * 100}%`, background: path.accent }} /></div></div>
      </div>
      <div className="learning-shell" style={{ '--path-accent': path.accent } as React.CSSProperties}>
        <aside className="lesson-rail">
          <div className="lesson-rail-eyebrow">{path.eyebrow}</div>
          <h1>{path.title}</h1>
          <p>{path.estimatedMinutes} 分钟 · {path.steps.length} 站</p>
          <nav className="lesson-nav" aria-label="路线步骤">
            {path.steps.map(s => {
              const active = s.order === step.order
              const doneStep = isStepDone(path.id, s.order)
              return <Link key={s.order} to={`/learn/${path.id}?step=${s.order}`} className={`lesson-nav-item ${active ? 'active' : ''} ${doneStep ? 'done' : ''}`}>
                <span className="lesson-num">{doneStep ? <Icon name="check" size={13} /> : String(s.order).padStart(2, '0')}</span>
                <span><b>{nodeName(s.nodeId)}</b><small>{s.headline}</small></span>
              </Link>
            })}
          </nav>
        </aside>
        <article className="lesson-article">
          <div className="lesson-label"><span>STATION {String(step.order).padStart(2, '0')} / {String(path.steps.length).padStart(2, '0')}</span><span className="lesson-mins">约 1 分钟</span></div>
          <h2>{step.headline}</h2>
          <div className="lesson-node-ref"><span>对应产业节点</span><Link to={`/map/${encodeURIComponent(step.nodeId)}`}>{nodeName(step.nodeId)} <Icon name="arrowUp" size={14} /></Link>{node?.source === 'legacy' && <em>旧版分类 · 未逐条核验</em>}{node?.source === 'curated' && <em>{node.curated?.reviewStatus === 'source_linked' ? '阶段三B · 有来源关联' : '阶段三A样板 · 有来源线索'}</em>}</div>
          <div className="lesson-blocks">
            {fieldMeta.map(([key, title, hint, icon]) => (
              <section className="lesson-block" key={key}>
                <div className="lesson-block-icon"><Icon name={icon} size={19} /></div>
                <div><div className="lesson-block-label">{title}<small>{hint}</small></div><p>{step[key]}</p></div>
              </section>
            ))}
          </div>
          <div className="next-question"><span>下一步，顺着这个问题走</span><p>{step.nextQuestion}</p></div>
          <div className="lesson-controls">
            {step.order > 1 ? <Link to={prevUrl} className="btn btn-outline"><Icon name="back" size={15} />上一站</Link> : <Link to="/learn" className="btn btn-outline"><Icon name="back" size={15} />路线首页</Link>}
            <button className={`btn ${done ? 'btn-soft' : 'btn-primary'}`} onClick={() => toggleStep(path.id, step.order)}><Icon name="check" size={15} />{done ? '已读 · 取消标记' : '标记为已读'}</button>
            {step.order < path.steps.length ? <Link to={nextUrl} className="btn btn-primary">下一站 <Icon name="arrow" size={15} /></Link> : null}
          </div>
          {step.order === path.steps.length && (
            <div className="finish-panel">
              <div className="finish-mark"><Icon name="spark" size={24} /></div>
              <div><b>这一条路线读完了</b><p>现在试着把镜头靠近一个产品：看BOM怎样从系统拆到模块，再追问真正的零部件、材料和工艺。</p></div>
              <div className="finish-actions"><Link to="/teardown" className="btn btn-primary btn-small">去产品拆解</Link><Link to="/map" className="btn btn-outline btn-small">回产业地图</Link><Link to="/opportunities" className="btn btn-outline btn-small">看机会研究方法</Link></div>
            </div>
          )}
          <p className="lesson-disclaimer"><Icon name="info" size={14} />这条路线的解释文字是编辑整理的入门讲解；关联的旧版节点仍保留“未逐条核验”状态。具体事实、企业与技术结论请以节点档案中挂接的证据和来源为准。</p>
        </article>
      </div>
    </div>
  )
}
