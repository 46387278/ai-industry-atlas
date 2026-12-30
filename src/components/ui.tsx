import type { ReactNode } from 'react'
import { evidenceLabels, type EvidenceClass } from '../types'

type IconName =
  | 'search' | 'bookmark' | 'compare' | 'arrow' | 'arrowUp' | 'back' | 'check' | 'plus' | 'close'
  | 'external' | 'layers' | 'grid' | 'wrench' | 'bulb' | 'target' | 'book' | 'chevron' | 'command'
  | 'trash' | 'download' | 'upload' | 'shield' | 'info' | 'spark' | 'network'

const paths: Record<IconName, ReactNode> = {
  search: <><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.4 15.4 4.3 4.3"/></>,
  bookmark: <path d="M6 4.5h12v16l-6-3.7-6 3.7z"/>,
  compare: <><path d="M5 7h14M5 17h14"/><path d="m8 4-3 3 3 3M16 14l3 3-3 3"/></>,
  arrow: <><path d="M4 12h15M13 6l6 6-6 6"/></>,
  arrowUp: <><path d="M6 18 18 6M8 6h10v10"/></>,
  back: <><path d="M20 12H5M11 6l-6 6 6 6"/></>,
  check: <path d="m5 12 4.5 4.5L19 7"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  external: <><path d="M13 5h6v6M19 5 10 14"/><path d="M10 7H5v12h12v-5"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  wrench: <path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5L15 12l-3-3z"/>,
  bulb: <><path d="M9 18h6M10 21h4"/><path d="M8.6 15.5a6 6 0 1 1 6.8 0c-.8.5-1.4 1.2-1.4 2.5h-4c0-1.3-.6-2-1.4-2.5Z"/></>,
  target: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 11h6"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  command: <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>,
  trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/><path d="M10 11v5M14 11v5"/></>,
  download: <><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16"/></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/></>,
  shield: <><path d="M12 3 4.5 6v5.5c0 4.4 2.8 7.7 7.5 9.5 4.7-1.8 7.5-5.1 7.5-9.5V6z"/><path d="m8.5 12 2.3 2.3 4.7-4.7"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.2"/></>,
  spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></>,
  network: <><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="m10.8 7-4.6 8.8M13.2 7l4.6 8.8M7.2 18h9.6"/></>,
}

export function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export function EvidenceBadge({ value, short = false }: { value: EvidenceClass; short?: boolean }) {
  return <span className={`evidence-badge evidence-${value}`} title={evidenceLabels[value]}><i />{short ? evidenceLabels[value].slice(0, 2) : evidenceLabels[value]}</span>
}

export function StatusBadge({ legacy = false, review }: { legacy?: boolean; review?: string }) {
  if (legacy) return <span className="status-badge legacy"><Icon name="info" size={13} />旧版迁移 · 尚未逐条核验</span>
  if (review === 'source_linked') return <span className="status-badge seed"><Icon name="check" size={13} />阶段三B · 来源关联</span>
  if (review === 'stage3a_seed') return <span className="status-badge seed"><Icon name="info" size={13} />阶段三A样板 · 已挂来源</span>
  return <span className="status-badge curated"><Icon name="check" size={13} />来源关联</span>
}

export function SectionTitle({ eyebrow, title, desc, action }: { eyebrow?: string; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <div className="eyebrow small">{eyebrow}</div>}
        <h2>{title}</h2>
        {desc && <p>{desc}</p>}
      </div>
      {action && <div className="section-action">{action}</div>}
    </div>
  )
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav className="breadcrumbs" aria-label="面包屑">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="crumb-piece">
          {i > 0 && <span className="crumb-sep">/</span>}
          {item.to ? <a href={item.to}>{item.label}</a> : <span className="crumb-current">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}
