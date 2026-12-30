import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * 只读解析 archive/v1/index.html 中的旧版声明，转存为独立 JSON。
 * 不修改原版，不把旧版公司/技术线索升级为已证实事实。
 */
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const archive = join(root, 'archive/v1/index.html')
const html = readFileSync(archive, 'utf8')
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'))

function extractDeclaration(startMarker: string, endMarker: string): string {
  const start = script.indexOf(startMarker)
  const end = script.indexOf(endMarker, start + startMarker.length)
  if (start < 0 || end < 0) throw new Error(`Cannot locate ${startMarker}`)
  return script.slice(start, end).trim()
}

function N(name: string, children: RawNode[] = []): RawNode {
  return { name, children }
}
type RawNode = { name: string; children: RawNode[] }
type RawCompany = {
  kind: 'top3' | 'rep'
  companies: string[]
  china?: string[]
  basis?: string
}

const treeCode = extractDeclaration('const tree = N("AI产业链全景图", [', '\nconst companyData')
  .split('\n').filter(line => !line.trim().startsWith('//')).join('\n').trim()
const companyCode = extractDeclaration('const companyData = {', '\nconst techData')
const techCode = extractDeclaration('const techData = {', '\nlet nodes =')
const tree = new Function('N', `${treeCode}; return tree;`)(N) as RawNode
if (!tree || !Array.isArray(tree.children)) {
  throw new Error(`Cannot evaluate archived tree: type=${typeof tree}, codeTail=${treeCode.slice(-160).replace(/\n/g, '\\n')}`)
}
const companyData = new Function(`${companyCode}; return companyData;`)() as Record<string, RawCompany>
const techData = new Function(`${techCode}; return techData;`)() as Record<string, string>

const topSlugs = ['hardware', 'system', 'software', 'model', 'application']
const rootId = 'legacy.root'
const idByPath = new Map<string, string>()
const pathById = new Map<string, string[]>()
const duplicateNames = new Map<string, number>()

function hashPath(path: string): string {
  return createHash('sha1').update(path, 'utf8').digest('hex').slice(0, 10)
}
function idFor(names: string[]): string {
  const path = names.join(' › ')
  if (idByPath.has(path)) return idByPath.get(path)!
  let id: string
  if (names.length === 1) id = rootId
  else if (names.length === 2) id = `legacy.${topSlugs[tree.children.findIndex(c => c.name === names[1])] ?? hashPath(path)}`
  else if (names.length === 3) id = `legacy.${topSlugs[tree.children.findIndex(c => c.name === names[1])]}.${hashPath(path)}`
  else id = `legacy.${hashPath(path)}`
  idByPath.set(path, id)
  pathById.set(id, names)
  return id
}

type LegacyNode = {
  id: string
  legacyRuntimeId: string
  name: string
  parentId: string | null
  depth: number
  sectionId: string | null
  sectionName: string | null
  order: number
  children: string[]
  evidenceStatus: 'legacy_unverified'
  knowledgeLevel: 'label_only'
  migratedFrom: string
}
const legacyNodes: LegacyNode[] = []
let runtimeIndex = 0

function walk(node: RawNode, names: string[], parentId: string | null, depth: number, order: number, sectionId: string | null, sectionName: string | null) {
  const myNames = [...names, node.name]
  const id = idFor(myNames)
  const legacyRuntimeId = `n${runtimeIndex++}`
  const childIds = node.children.map(c => idFor([...myNames, c.name]))
  const mySectionId = depth === 1 ? id : sectionId
  const mySectionName = depth === 1 ? node.name : sectionName
  legacyNodes.push({
    id,
    legacyRuntimeId,
    name: node.name,
    parentId,
    depth,
    sectionId: mySectionId,
    sectionName: mySectionName,
    order,
    children: childIds,
    evidenceStatus: 'legacy_unverified',
    knowledgeLevel: 'label_only',
    migratedFrom: 'archive/v1/index.html',
  })
  if (depth > 0) duplicateNames.set(node.name, (duplicateNames.get(node.name) ?? 0) + 1)
  node.children.forEach((child, ix) => walk(child, myNames, id, depth + 1, ix, mySectionId, mySectionName))
}
walk(tree, [], null, 0, 0, null, null)

if (legacyNodes.length !== 594) throw new Error(`Expected 594 legacy nodes, got ${legacyNodes.length}`)
if (new Set(legacyNodes.map(n => n.id)).size !== legacyNodes.length) throw new Error('Duplicate stable IDs')

const byName = new Map<string, LegacyNode[]>()
for (const n of legacyNodes) {
  if (n.depth === 0) continue
  byName.set(n.name, [...(byName.get(n.name) ?? []), n])
}
for (const key of Object.keys(companyData)) if (!byName.has(key)) throw new Error(`Legacy company key not matched: ${key}`)
for (const key of Object.keys(techData)) if (!byName.has(key)) throw new Error(`Legacy tech key not matched: ${key}`)

const leads: Array<Record<string, unknown>> = []
for (const [name, value] of Object.entries(companyData)) {
  for (const n of byName.get(name) ?? []) {
    leads.push({
      id: `lead.company.${n.id.replace(/^legacy\./, '')}`,
      nodeId: n.id,
      kind: value.kind,
      companies: value.companies,
      china: value.china ?? [],
      editorialBasis: value.basis ?? null,
      evidenceIds: [],
      reviewStatus: 'legacy_unverified',
      displayAs: 'legacy_editorial_lead',
      note: '旧版编辑线索，未逐条核验；原TOP3/代表企业标签不等同于已证实的市场排名。',
    })
  }
}
const techLeads = Object.entries(techData).flatMap(([name, text]) =>
  (byName.get(name) ?? []).map(n => ({
    id: `lead.tech.${n.id.replace(/^legacy\./, '')}`,
    nodeId: n.id,
    text,
    evidenceIds: [],
    reviewStatus: 'legacy_unverified',
    displayAs: 'legacy_editorial_lead',
    note: '旧版编辑技术摘要，未逐条附来源；作为待核验线索保留。',
  })),
)

const levels: Record<string, number> = {}
for (const n of legacyNodes) levels[String(n.depth)] = (levels[String(n.depth)] ?? 0) + 1
const report = {
  generatedAt: new Date().toISOString(),
  source: 'archive/v1/index.html',
  sourcePublicMain: '69754bc',
  sourceSha256: createHash('sha256').update(readFileSync(archive)).digest('hex').toUpperCase(),
  idStrategy: 'root fixed; top section semantic slug; other nodes SHA-1(path) first 10 hex chars. Order independent for a fixed path.',
  checks: {
    nodesPreserved: legacyNodes.length,
    expectedNodes: 594,
    uniqueStableIds: new Set(legacyNodes.map(n => n.id)).size,
    topSections: tree.children.length,
    internalNodes: legacyNodes.filter(n => n.children.length > 0).length,
    leafNodes: legacyNodes.filter(n => n.children.length === 0).length,
    maxDepth: Math.max(...legacyNodes.map(n => n.depth)),
    levels,
    companyLeadNodes: new Set(leads.map(l => l.nodeId)).size,
    companyLeads: leads.length,
    top3LegacyLeads: leads.filter(l => l.kind === 'top3').length,
    representativeLegacyLeads: leads.filter(l => l.kind === 'rep').length,
    techLeadNodes: new Set(techLeads.map(l => l.nodeId)).size,
    techLeads: techLeads.length,
    duplicateDisplayNames: [...duplicateNames.entries()].filter(([, n]) => n > 1).length,
  },
}

const outDir = join(root, 'data/legacy')
mkdirSync(outDir, { recursive: true })
const write = (file: string, value: unknown) => writeFileSync(join(outDir, file), JSON.stringify(value, null, 2) + '\n', 'utf8')
write('legacyNodes.json', legacyNodes)
write('legacyCompanyLeads.json', leads)
write('legacyTechLeads.json', techLeads)
write('migration-report.json', report)
console.log(JSON.stringify(report.checks, null, 2))
