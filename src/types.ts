export type NodeKind =
  | 'industry'
  | 'application'
  | 'scenario'
  | 'product'
  | 'system'
  | 'subsystem'
  | 'module'
  | 'component'
  | 'material'
  | 'process'
  | 'equipment'
  | 'inspection'

export type EvidenceClass =
  | 'fact_primary'
  | 'company_disclosure'
  | 'industry_estimate'
  | 'reasoned_inference'
  | 'unverified_hypothesis'

export interface CuratedNode {
  id: string
  name: string
  kind: NodeKind
  what: string
  problem: string
  whyAI: string
  analogy?: string
  keyTech?: string
  aliases?: string[]
  tags?: string[]
  maturity?: 'unknown' | 'concept' | 'research' | 'commercial' | 'mass_production'
  reviewStatus: string
  evidenceIds: string[]
  updatedAt: string
}

export interface LegacyNode {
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

export interface LegacyCompanyLead {
  id: string
  nodeId: string
  kind: 'top3' | 'rep'
  companies: string[]
  china: string[]
  editorialBasis: string | null
  evidenceIds: string[]
  reviewStatus: 'legacy_unverified'
  displayAs: 'legacy_editorial_lead'
  note: string
}

export interface LegacyTechLead {
  id: string
  nodeId: string
  text: string
  evidenceIds: string[]
  reviewStatus: 'legacy_unverified'
  displayAs: 'legacy_editorial_lead'
  note: string
}

export interface Relation {
  id: string
  from: string
  to: string
  type: string
  description: string
  context?: string
  evidenceIds: string[]
  confidence: string
  status: string
}

export interface BomEdge {
  id: string
  parentId: string
  childId: string
  context: string
  function: string
  criticality: 'core' | 'important' | 'general' | 'unknown'
  quantity: string | null
  substitutability: 'low' | 'medium' | 'high' | 'unknown'
  evidenceIds: string[]
  reviewStatus: string
}

export interface Company {
  id: string
  name: string
  shortName?: string
  region?: string
  website?: string
  role: string
  reviewStatus: string
  evidenceIds: string[]
  updatedAt: string
}

export interface Offering {
  id: string
  companyId: string
  nodeId: string
  role: string
  scope: string
  productLine: string
  evidenceIds: string[]
  status: string
}

export interface TechRoute {
  id: string
  name: string
  description: string
  nodeIds: string[]
  evidenceIds: string[]
  status: string
}

export interface MarketSignal {
  id: string
  nodeId: string
  title: string
  signalType: string
  valueText: string
  period: string
  geography: string
  evidenceIds: string[]
  reviewStatus: string
}

export interface SourceRecord {
  id: string
  title: string
  publisher: string
  sourceType: string
  url: string
  publishedAt: string | null
  accessedAt: string
  notes?: string
}

export interface EvidenceRecord {
  id: string
  evidenceClass: EvidenceClass
  statement: string
  subjectIds: string[]
  sourceId: string
  locator: string
  asOf: string | null
  retrievedAt: string
  confidence: 'high' | 'medium' | 'low'
  notes?: string
}

export interface OpportunityAnswer {
  text: string
  evidenceClass: EvidenceClass
  evidenceIds: string[]
}

export type OpportunityQuestionKey =
  | 'use'
  | 'customers'
  | 'whyBuy'
  | 'existingSuppliers'
  | 'domesticInternational'
  | 'demandEvidence'
  | 'supplyEvidence'
  | 'barriers'
  | 'resources'
  | 'certifications'
  | 'substitution'
  | 'smallBusinessFit'
  | 'entryModes'

export interface OpportunityAssumption {
  id: string
  text: string
  validationMethod: string
  status: 'unverified' | 'supports' | 'contradicts'
}

export interface Opportunity {
  id: string
  title: string
  status: string
  isConclusion: boolean
  evidenceGrade: 'A' | 'B' | 'C' | 'D'
  summary: string
  targetNodeIds: string[]
  categories: string[]
  customerHypothesis: string
  questions: Record<OpportunityQuestionKey, OpportunityAnswer>
  assumptions: OpportunityAssumption[]
  nextValidation: string[]
  evidenceIds: string[]
  counterEvidenceIds: string[]
  updatedAt: string
}

export interface LearningStep {
  order: number
  nodeId: string
  headline: string
  what: string
  problem: string
  whyAI: string
  analogy: string
  nextQuestion: string
}

export interface LearningPath {
  id: string
  title: string
  eyebrow: string
  description: string
  estimatedMinutes: number
  accent: string
  steps: LearningStep[]
  updatedAt: string
}

export interface DataSnapshot {
  nodes: CuratedNode[]
  relations: Relation[]
  bomEdges: BomEdge[]
  companies: Company[]
  offerings: Offering[]
  techRoutes: TechRoute[]
  marketSignals: MarketSignal[]
  evidence: EvidenceRecord[]
  sources: SourceRecord[]
  opportunities: Opportunity[]
  learningPaths: LearningPath[]
}

export const evidenceLabels: Record<EvidenceClass, string> = {
  fact_primary: '一手事实',
  company_disclosure: '企业披露',
  industry_estimate: '机构/行业估计',
  reasoned_inference: '合理推断',
  unverified_hypothesis: '待验证假设',
}

export const kindLabels: Record<NodeKind, string> = {
  industry: '行业',
  application: '应用',
  scenario: '场景',
  product: '产品',
  system: '系统',
  subsystem: '子系统',
  module: '模块',
  component: '零部件',
  material: '材料',
  process: '工艺',
  equipment: '生产设备',
  inspection: '检测/测试',
}

export const questionLabels: Record<OpportunityQuestionKey, string> = {
  use: '具体用途',
  customers: '下游客户是谁',
  whyBuy: '客户为什么采购',
  existingSuppliers: '现有供应商',
  domesticInternational: '国内/国外主要企业',
  demandEvidence: '需求与增长证据',
  supplyEvidence: '短缺、交期或质量问题',
  barriers: '技术与生产门槛',
  resources: '设备、资金、人才',
  certifications: '认证与客户验证',
  substitution: '替代与新技术风险',
  smallBusinessFit: '小型企业能否参与',
  entryModes: '可进入方式',
}
