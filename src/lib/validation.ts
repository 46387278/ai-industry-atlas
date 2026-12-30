import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import schema from '../../data/schema/knowledge.schema.json'
import type { DataSnapshot, LegacyCompanyLead, LegacyNode, LegacyTechLead } from '../types'
import report from '../../data/legacy/migration-report.json'

const ajv = new Ajv2020({ allErrors: true, strict: false })
addFormats(ajv)
const validate = ajv.compile(schema)

export function validateSchema(data: DataSnapshot): string[] {
  if (validate(data)) return []
  return (validate.errors ?? []).map(e => `${e.instancePath || '/'} ${e.message ?? 'schema error'}`)
}

export function validateCuratedData(data: DataSnapshot, legacy: LegacyNode[]): string[] {
  const errors: string[] = []
  const legacyIds = new Set(legacy.map(n => n.id))
  const ids = new Set<string>()
  const add = (id: string, scope: string) => {
    if (ids.has(id)) errors.push(`Duplicate ID across curated data: ${id} (${scope})`)
    ids.add(id)
  }
  const need = (ref: string, target: Set<string>, context: string) => {
    if (!target.has(ref)) errors.push(`Dangling reference ${ref} from ${context}`)
  }

  data.nodes.forEach(n => add(n.id, 'nodes'))
  data.relations.forEach(n => add(n.id, 'relations'))
  data.bomEdges.forEach(n => add(n.id, 'bomEdges'))
  data.companies.forEach(n => add(n.id, 'companies'))
  data.offerings.forEach(n => add(n.id, 'offerings'))
  data.techRoutes.forEach(n => add(n.id, 'techRoutes'))
  data.marketSignals.forEach(n => add(n.id, 'marketSignals'))
  data.evidence.forEach(n => add(n.id, 'evidence'))
  data.sources.forEach(n => add(n.id, 'sources'))
  data.opportunities.forEach(n => add(n.id, 'opportunities'))
  data.learningPaths.forEach(n => add(n.id, 'learningPaths'))

  const nodeIds = new Set([...data.nodes.map(n => n.id), ...legacyIds])
  const evidenceIds = new Set(data.evidence.map(e => e.id))
  const sourceIds = new Set(data.sources.map(s => s.id))
  const companyIds = new Set(data.companies.map(c => c.id))

  const checkEvidence = (refs: string[], context: string) => refs.forEach(ref => need(ref, evidenceIds, context))
  data.evidence.forEach(e => {
    need(e.sourceId, sourceIds, `evidence ${e.id}.sourceId`)
    e.subjectIds.forEach(id => need(id, nodeIds, `evidence ${e.id}.subjectIds`))
  })
  data.nodes.forEach(n => {
    checkEvidence(n.evidenceIds, `node ${n.id}`)
    n.evidenceIds.forEach(ref => {
      const ev = data.evidence.find(e => e.id === ref)
      if (ev && !ev.subjectIds.includes(n.id)) errors.push(`Evidence ${ref} is attached to node ${n.id} but not listed in its subjectIds`)
    })
  })
  data.sources.forEach(s => {
    if (!s.url.startsWith('https://')) errors.push(`Source ${s.id} must have an https URL`)
  })
  data.relations.forEach(r => {
    need(r.from, nodeIds, `relation ${r.id}.from`)
    need(r.to, nodeIds, `relation ${r.id}.to`)
    checkEvidence(r.evidenceIds, `relation ${r.id}`)
  })
  data.bomEdges.forEach(b => {
    need(b.parentId, nodeIds, `bomEdge ${b.id}.parentId`)
    need(b.childId, nodeIds, `bomEdge ${b.id}.childId`)
    if (b.parentId === b.childId) errors.push(`BOM self-loop: ${b.id}`)
    checkEvidence(b.evidenceIds, `bomEdge ${b.id}`)
  })
  data.companies.forEach(c => checkEvidence(c.evidenceIds, `company ${c.id}`))
  data.offerings.forEach(o => {
    need(o.companyId, companyIds, `offering ${o.id}.companyId`)
    need(o.nodeId, nodeIds, `offering ${o.id}.nodeId`)
    checkEvidence(o.evidenceIds, `offering ${o.id}`)
  })
  data.techRoutes.forEach(r => {
    r.nodeIds.forEach(id => need(id, nodeIds, `techRoute ${r.id}.nodeIds`))
    checkEvidence(r.evidenceIds, `techRoute ${r.id}`)
  })
  data.marketSignals.forEach(s => {
    need(s.nodeId, nodeIds, `marketSignal ${s.id}.nodeId`)
    checkEvidence(s.evidenceIds, `marketSignal ${s.id}`)
  })
  data.opportunities.forEach(o => {
    o.targetNodeIds.forEach(id => need(id, nodeIds, `opportunity ${o.id}.targetNodeIds`))
    checkEvidence(o.evidenceIds, `opportunity ${o.id}.evidenceIds`)
    checkEvidence(o.counterEvidenceIds, `opportunity ${o.id}.counterEvidenceIds`)
    Object.entries(o.questions).forEach(([key, a]) => checkEvidence(a.evidenceIds, `opportunity ${o.id}.questions.${key}`))
    if (o.evidenceGrade === 'D' && o.isConclusion) errors.push(`Opportunity ${o.id} is grade D but marked as conclusion`)
  })
  data.learningPaths.forEach(p => {
    p.steps.forEach(s => need(s.nodeId, nodeIds, `learningPath ${p.id}.step ${s.order}`))
  })
  return errors
}

export function validateLegacyMigration(
  legacy: LegacyNode[],
  companyLeads: LegacyCompanyLead[],
  techLeads: LegacyTechLead[],
): string[] {
  const errors: string[] = []
  if (legacy.length !== 594) errors.push(`Expected 594 legacy nodes, got ${legacy.length}`)
  if (new Set(legacy.map(n => n.id)).size !== legacy.length) errors.push('Legacy stable IDs are not unique')
  if (legacy.some(n => n.evidenceStatus !== 'legacy_unverified')) errors.push('Every legacy node must remain legacy_unverified')
  if (legacy.some(n => n.knowledgeLevel !== 'label_only')) errors.push('Legacy nodes must remain label_only')
  const byId = new Map(legacy.map(n => [n.id, n]))
  legacy.forEach(n => {
    if (n.parentId !== null) {
      const p = byId.get(n.parentId)
      if (!p) errors.push(`Legacy parent missing: ${n.id} -> ${n.parentId}`)
      else if (!p.children.includes(n.id)) errors.push(`Legacy parent child link missing: ${n.id}`)
    }
    n.children.forEach(id => {
      const c = byId.get(id)
      if (!c) errors.push(`Legacy child missing: ${n.id} -> ${id}`)
      else if (c.parentId !== n.id) errors.push(`Legacy child parent mismatch: ${id}`)
    })
  })
  if (companyLeads.some(l => l.reviewStatus !== 'legacy_unverified' || l.evidenceIds.length > 0)) errors.push('Company leads must remain unverified without evidence')
  if (techLeads.some(l => l.reviewStatus !== 'legacy_unverified' || l.evidenceIds.length > 0)) errors.push('Tech leads must remain unverified without evidence')
  if (companyLeads.length !== 98) errors.push(`Expected 98 company leads, got ${companyLeads.length}`)
  if (techLeads.length !== 98) errors.push(`Expected 98 tech leads, got ${techLeads.length}`)
  if (companyLeads.some(l => !byId.has(l.nodeId))) errors.push('A legacy company lead references a missing node')
  if (techLeads.some(l => !byId.has(l.nodeId))) errors.push('A legacy tech lead references a missing node')
  const r = report.checks
  if (r.nodesPreserved !== legacy.length || r.uniqueStableIds !== legacy.length) errors.push('Migration report does not match migrated nodes')
  return errors
}
