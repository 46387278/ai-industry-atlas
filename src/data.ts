import nodesJson from '../data/curated/nodes.json'
import relationsJson from '../data/curated/relations.json'
import bomEdgesJson from '../data/curated/bomEdges.json'
import companiesJson from '../data/curated/companies.json'
import offeringsJson from '../data/curated/offerings.json'
import techRoutesJson from '../data/curated/techRoutes.json'
import marketSignalsJson from '../data/curated/marketSignals.json'
import evidenceJson from '../data/curated/evidence.json'
import sourcesJson from '../data/curated/sources.json'
import opportunitiesJson from '../data/curated/opportunities.json'
import learningPathsJson from '../data/curated/learningPaths.json'
import legacyNodesJson from '../data/legacy/legacyNodes.json'
import legacyCompanyLeadsJson from '../data/legacy/legacyCompanyLeads.json'
import legacyTechLeadsJson from '../data/legacy/legacyTechLeads.json'
import migrationReportJson from '../data/legacy/migration-report.json'
import type {
  BomEdge,
  Company,
  CuratedNode,
  DataSnapshot,
  EvidenceRecord,
  LegacyCompanyLead,
  LegacyNode,
  LegacyTechLead,
  LearningPath,
  MarketSignal,
  Offering,
  Opportunity,
  Relation,
  SourceRecord,
  TechRoute,
} from './types'
import { kindLabels } from './types'

export const curatedNodes = nodesJson as CuratedNode[]
export const curatedRelations = relationsJson as Relation[]
export const curatedBomEdges = bomEdgesJson as BomEdge[]
export const curatedCompanies = companiesJson as Company[]
export const curatedOfferings = offeringsJson as Offering[]
export const curatedTechRoutes = techRoutesJson as TechRoute[]
export const curatedMarketSignals = marketSignalsJson as MarketSignal[]
export const curatedEvidence = evidenceJson as EvidenceRecord[]
export const curatedSources = sourcesJson as SourceRecord[]
export const curatedOpportunities = opportunitiesJson as Opportunity[]
export const curatedLearningPaths = learningPathsJson as LearningPath[]
export const legacyNodes = legacyNodesJson as LegacyNode[]
export const legacyCompanyLeads = legacyCompanyLeadsJson as LegacyCompanyLead[]
export const legacyTechLeads = legacyTechLeadsJson as LegacyTechLead[]
export const migrationReport = migrationReportJson

export const snapshot: DataSnapshot = {
  nodes: curatedNodes,
  relations: curatedRelations,
  bomEdges: curatedBomEdges,
  companies: curatedCompanies,
  offerings: curatedOfferings,
  techRoutes: curatedTechRoutes,
  marketSignals: curatedMarketSignals,
  evidence: curatedEvidence,
  sources: curatedSources,
  opportunities: curatedOpportunities,
  learningPaths: curatedLearningPaths,
}

export const legacyById = new Map(legacyNodes.map(n => [n.id, n]))
export const curatedById = new Map(curatedNodes.map(n => [n.id, n]))
export const evidenceById = new Map(curatedEvidence.map(e => [e.id, e]))
export const sourceById = new Map(curatedSources.map(s => [s.id, s]))
export const companyById = new Map(curatedCompanies.map(c => [c.id, c]))
export const techLeadByNode = new Map(legacyTechLeads.map(t => [t.nodeId, t]))
export const companyLeadByNode = new Map(legacyCompanyLeads.map(t => [t.nodeId, t]))

export const SECTION_COLORS: Record<string, string> = {
  'legacy.hardware': '#22a9c7',
  'legacy.system': '#259c82',
  'legacy.software': '#c08c2d',
  'legacy.model': '#826acf',
  'legacy.application': '#c25e82',
}

export interface AnyNodeView {
  id: string
  name: string
  source: 'legacy' | 'curated'
  kindLabel: string
  what?: string
  problem?: string
  whyAI?: string
  analogy?: string
  keyTech?: string
  reviewStatus: string
  evidenceIds: string[]
  updatedAt?: string
  legacy?: LegacyNode
  curated?: CuratedNode
}

export function getNodeView(id: string): AnyNodeView | undefined {
  const curated = curatedById.get(id)
  if (curated) {
    return { ...curated, source: 'curated', kindLabel: kindLabels[curated.kind], curated, reviewStatus: curated.reviewStatus }
  }
  const legacy = legacyById.get(id)
  if (!legacy) return undefined
  return {
    id: legacy.id,
    name: legacy.name,
    source: 'legacy',
    kindLabel: '旧版分类节点',
    reviewStatus: 'legacy_unverified',
    evidenceIds: [],
    legacy,
  }
}

export function nodeName(id: string): string {
  return curatedById.get(id)?.name ?? legacyById.get(id)?.name ?? id
}

export function topSectionId(id: string): string | null {
  const n = legacyById.get(id) ?? curatedById.get(id)
  if (!n) return null
  if ('sectionId' in n) return n.sectionId
  return null
}

export function legacyPath(id: string): LegacyNode[] {
  const out: LegacyNode[] = []
  let n = legacyById.get(id)
  while (n) {
    out.unshift(n)
    n = n.parentId ? legacyById.get(n.parentId) : undefined
  }
  return out
}

export function legacyChildren(id: string): LegacyNode[] {
  return (legacyById.get(id)?.children ?? []).map(cid => legacyById.get(cid)).filter(Boolean) as LegacyNode[]
}

export function bomChildren(id: string): Array<{ edge: BomEdge; node: CuratedNode }> {
  return curatedBomEdges
    .filter(e => e.parentId === id)
    .map(edge => ({ edge, node: curatedById.get(edge.childId)! }))
    .filter(x => Boolean(x.node))
}

export function bomParents(id: string): Array<{ edge: BomEdge; node: CuratedNode }> {
  return curatedBomEdges
    .filter(e => e.childId === id)
    .map(edge => ({ edge, node: curatedById.get(edge.parentId)! }))
    .filter(x => Boolean(x.node))
}

export function offeringsForNode(nodeId: string): Array<{ offering: Offering; company: Company }> {
  return curatedOfferings
    .filter(o => o.nodeId === nodeId)
    .map(offering => ({ offering, company: companyById.get(offering.companyId)! }))
    .filter(x => Boolean(x.company))
}

export function offeringsForCompany(companyId: string): Offering[] {
  return curatedOfferings.filter(o => o.companyId === companyId)
}

export function evidenceFor(ids: string[]): EvidenceRecord[] {
  return ids.map(id => evidenceById.get(id)).filter(Boolean) as EvidenceRecord[]
}

export function opportunitiesForNode(nodeId: string): Opportunity[] {
  return curatedOpportunities.filter(o => o.targetNodeIds.includes(nodeId))
}

export function routesForNode(nodeId: string): TechRoute[] {
  return curatedTechRoutes.filter(r => r.nodeIds.includes(nodeId))
}

export const relationTypeLabels: Record<string, string> = {
  classified_as: '分类归属',
  bom_uses: 'BOM组成',
  used_in: '用于',
  requires_material: '需要材料',
  made_by_process: '制造工艺',
  process_uses_equipment: '使用设备',
  inspection_for: '检测对象',
  supplies: '供应',
  sold_to: '面向客户',
  substitutes: '替代',
  competes_with: '竞争',
  depends_on: '依赖',
  learn_next: '下一步学习',
}

export interface RelationLink {
  relation: Relation
  direction: 'out' | 'in'
  otherId: string
  otherName: string
  typeLabel: string
}

export function relationsForNode(nodeId: string): RelationLink[] {
  return curatedRelations
    .filter(r => r.from === nodeId || r.to === nodeId)
    .map(relation => {
      const direction = relation.from === nodeId ? 'out' : 'in'
      const otherId = direction === 'out' ? relation.to : relation.from
      return {
        relation,
        direction,
        otherId,
        otherName: nodeName(otherId),
        typeLabel: relationTypeLabels[relation.type] ?? relation.type,
      }
    })
}

export function stepsForNode(nodeId: string): Array<{ path: LearningPath; order: number }> {
  const out: Array<{ path: LearningPath; order: number }> = []
  curatedLearningPaths.forEach(path => path.steps.forEach(s => { if (s.nodeId === nodeId) out.push({ path, order: s.order }) }))
  return out
}

export function entityName(id: string): string {
  return curatedById.get(id)?.name ?? legacyById.get(id)?.name ?? companyById.get(id)?.shortName ?? companyById.get(id)?.name ?? curatedTechRoutes.find(r => r.id === id)?.name ?? id
}

export const TYPE_COLORS: Record<string, string> = {
  system: '#159fb7',
  module: '#2a8b7f',
  component: '#b17922',
  material: '#8c67c4',
  process: '#bf6a55',
  equipment: '#4668b0',
  inspection: '#9c5a83',
}
