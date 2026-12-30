import {
  companyLeadByNode,
  curatedCompanies,
  curatedNodes,
  curatedOpportunities,
  curatedTechRoutes,
  legacyNodes,
  legacyTechLeads,
  companyById,
  curatedById,
  legacyById,
} from '../data'
import { kindLabels, type NodeKind } from '../types'

export type SearchType = 'node' | 'company' | 'opportunity' | 'route'

export interface SearchItem {
  id: string
  type: SearchType
  title: string
  subtitle: string
  to: string
  keywords: string
  status: 'curated' | 'legacy' | 'source_linked'
}

export const searchTypeLabels: Record<SearchType, string> = {
  node: '节点',
  company: '企业',
  opportunity: '机会研究',
  route: '技术路线',
}

const techLeadByNode = new Map(legacyTechLeads.map(t => [t.nodeId, t.text]))

export const searchIndex: SearchItem[] = [
  ...curatedNodes.map(n => ({
    id: n.id,
    type: 'node' as const,
    title: n.name,
    subtitle: `${kindLabels[n.kind as NodeKind]} · ${n.what}`,
    to: `/map/${encodeURIComponent(n.id)}`,
    keywords: [n.name, ...(n.aliases ?? []), n.what, n.keyTech ?? '', n.tags?.join(' ') ?? ''].join(' '),
    status: 'curated' as const,
  })),
  ...legacyNodes.filter(n => n.depth > 0).map(n => ({
    id: n.id,
    type: 'node' as const,
    title: n.name,
    subtitle: `旧版产业地图节点 · ${n.sectionName ?? '分类'} · 未逐条核验`,
    to: `/map/${encodeURIComponent(n.id)}`,
    keywords: [n.name, techLeadByNode.get(n.id) ?? '', ...(companyLeadByNode.get(n.id)?.companies ?? []), ...(companyLeadByNode.get(n.id)?.china ?? [])].join(' '),
    status: 'legacy' as const,
  })),
  ...curatedCompanies.map(c => ({
    id: c.id,
    type: 'company' as const,
    title: c.shortName ?? c.name,
    subtitle: `企业 · ${c.role}`,
    to: `/company/${encodeURIComponent(c.id)}`,
    keywords: [c.name, c.shortName ?? '', c.role, c.region ?? ''].join(' '),
    status: 'source_linked' as const,
  })),
  ...curatedOpportunities.map(o => ({
    id: o.id,
    type: 'opportunity' as const,
    title: o.title,
    subtitle: `机会研究草案 · 证据等级 ${o.evidenceGrade} · ${o.isConclusion ? '研究结论' : '非结论'}`,
    to: `/opportunities/${encodeURIComponent(o.id)}`,
    keywords: [o.title, o.summary, ...o.categories].join(' '),
    status: 'source_linked' as const,
  })),
  ...curatedTechRoutes.map(r => ({
    id: r.id,
    type: 'route' as const,
    title: r.name,
    subtitle: `技术路线 · ${r.description}`,
    to: `/teardown?route=${encodeURIComponent(r.id)}`,
    keywords: [r.name, r.description, ...r.nodeIds.map(id => curatedById.get(id)?.name ?? '')].join(' '),
    status: 'source_linked' as const,
  })),
]

export function searchAll(rawQuery: string): SearchItem[] {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return []
  return searchIndex
    .filter(item => `${item.title} ${item.keywords}`.toLowerCase().includes(q))
    .sort((a, b) => {
      const at = a.title.toLowerCase(), bt = b.title.toLowerCase()
      const rank = (title: string) => title === q ? 0 : title.startsWith(q) ? 1 : title.includes(q) ? 2 : 3
      return rank(at) - rank(bt) || (a.type === 'node' ? 0 : 1) - (b.type === 'node' ? 0 : 1) || a.title.localeCompare(b.title, 'zh-CN')
    })
}

export function resolveEntity(id: string): { name: string; sub: string; to: string; type: string } | null {
  const c = curatedById.get(id)
  if (c) return { name: c.name, sub: kindLabels[c.kind as NodeKind], to: `/map/${encodeURIComponent(id)}`, type: '节点' }
  const l = legacyById.get(id)
  if (l) return { name: l.name, sub: '旧版节点 · 未核验', to: `/map/${encodeURIComponent(id)}`, type: '节点' }
  const co = companyById.get(id)
  if (co) return { name: co.shortName ?? co.name, sub: co.role, to: `/company/${encodeURIComponent(id)}`, type: '企业' }
  const route = curatedTechRoutes.find(r => r.id === id)
  if (route) return { name: route.name, sub: '技术路线', to: `/teardown?route=${encodeURIComponent(id)}`, type: '技术路线' }
  return null
}
