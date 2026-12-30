import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useWorkspace } from '../workspace'
import { searchAll, searchTypeLabels } from '../lib/search'
import { resolveEntity } from '../lib/search'
import { Icon } from './ui'

function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const results = useMemo(() => searchAll(query).slice(0, 24), [query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    window.setTimeout(() => inputRef.current?.focus(), 20)
  }, [open])
  useEffect(() => { setActive(0) }, [query])
  if (!open) return null

  const choose = (to: string) => { onClose(); navigate(to) }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(results.length - 1, a + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)) }
    if (e.key === 'Enter' && results[active]) { e.preventDefault(); choose(results[active].to) }
    if (e.key === 'Escape') onClose()
  }
  return (
    <div className="search-overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section className="search-dialog" role="dialog" aria-modal="true" aria-label="全局搜索" onKeyDown={onKeyDown}>
        <div className="search-dialog-input">
          <Icon name="search" size={21} />
          <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索产品、零部件、材料、企业、机会…" aria-label="搜索关键词" />
          <kbd>ESC</kbd>
        </div>
        {!query ? (
          <div className="search-suggest">
            <div className="search-suggest-title">从一个真实问题开始</div>
            <div className="suggest-grid">
              {[
                ['冷板', '部件 / 系统样板'],
                ['ASML', '旧版企业线索'],
                ['CDU', '阶段三B样板链'],
                ['皖仪', '检测企业披露'],
                ['证据', '研究方法'],
              ].map(([q, hint]) => <button key={q} onClick={() => setQuery(q)}><b>{q}</b><span>{hint}</span></button>)}
            </div>
            <p className="search-footnote">旧版594个节点的名称、旧企业/技术线索也可检索；旧线索会明确标为“未核验”。</p>
          </div>
        ) : results.length === 0 ? (
          <div className="search-empty"><Icon name="search" size={28} /><b>没有找到相关对象</b><p>试试产品部件名、公司名，或更短的关键词。</p></div>
        ) : (
          <div className="search-results" role="listbox">
            <div className="search-result-count">找到 {searchAll(query).length} 项 · 用 ↑ ↓ 选择，Enter 打开</div>
            {results.map((item, i) => (
              <button key={`${item.type}-${item.id}`} role="option" aria-selected={i === active} className={`search-result ${i === active ? 'active' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => choose(item.to)}>
                <span className={`search-type search-type-${item.type}`}>{searchTypeLabels[item.type]}</span>
                <span className="search-result-body"><b>{item.title}</b><small>{item.subtitle}</small></span>
                {item.status === 'legacy' && <span className="search-legacy">未核验</span>}
                <Icon name="arrow" size={15} />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function CompareBar() {
  const { state, removeCompare } = useWorkspace()
  const location = useLocation()
  if (!state.compare.length || location.pathname === '/compare') return null
  return (
    <div className="compare-bar">
      <div className="compare-bar-inner">
        <span className="compare-label"><Icon name="compare" size={16} />对比篮 <b>{state.compare.length}/4</b></span>
        <div className="compare-items">
          {state.compare.map(id => { const e = resolveEntity(id); return e && <span key={id} className="compare-chip">{e.name}<button onClick={() => removeCompare(id)} aria-label={`移除${e.name}`}><Icon name="close" size={12} /></button></span> })}
        </div>
        <Link to="/compare" className="btn btn-light btn-small">打开对比 <Icon name="arrow" size={14} /></Link>
      </div>
    </div>
  )
}

export function Shell() {
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const { state } = useWorkspace()
  const workspaceCount = new Set([...state.favorites, ...state.researchList, ...Object.keys(state.marks)]).size

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(v => !v) }
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
  useEffect(() => {
    if (!searchOpen) window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname, searchOpen])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="层流产业研究台首页">
            <span className="brand-glyph"><i /><i /><i /></span>
            <span className="brand-text"><b>层流</b><small>LAMINAR · AI产业研究台</small></span>
          </Link>
          <nav className="main-nav" aria-label="主导航">
            <NavLink to="/learn" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Icon name="book" size={15} />产业认知</NavLink>
            <NavLink to="/map" end={false} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Icon name="layers" size={15} />产业地图</NavLink>
            <NavLink to="/teardown" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Icon name="wrench" size={15} />产品拆解</NavLink>
            <NavLink to="/opportunities" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Icon name="target" size={15} />创业机会</NavLink>
          </nav>
          <div className="top-actions">
            <button className="search-trigger" onClick={() => setSearchOpen(true)} aria-label="打开全局搜索">
              <Icon name="search" size={16} /><span>搜索节点、零件或企业</span><kbd>Ctrl K</kbd>
            </button>
            <Link to="/workspace" className="top-icon-link" title="我的研究清单" aria-label="我的研究清单"><Icon name="bookmark" size={18} />{workspaceCount > 0 && <span className="count-badge">{workspaceCount}</span>}</Link>
          </div>
        </div>
      </header>
      <main className="main-area"><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand"><span className="brand-glyph small"><i /><i /><i /></span><b>层流</b><span>AI产业认知与硬件创业研究工作台 · 阶段三B · 可追溯样板链</span></div>
          <div className="footer-links"><Link to="/methodology">数据与证据方法</Link><Link to="/map">产业地图</Link><Link to="/workspace">我的研究清单</Link><span>本地优先 · 无账号 · 无后端</span></div>
        </div>
      </footer>
      <CompareBar />
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
