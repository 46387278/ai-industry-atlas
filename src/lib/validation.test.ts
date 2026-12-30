import { describe, expect, it } from 'vitest'
import {
  curatedBomEdges,
  curatedCompanies,
  curatedEvidence,
  curatedLearningPaths,
  curatedNodes,
  curatedOpportunities,
  curatedRelations,
  curatedSources,
  curatedTechRoutes,
  legacyCompanyLeads,
  legacyNodes,
  legacyTechLeads,
  snapshot,
} from '../data'
import { validateCuratedData, validateLegacyMigration, validateSchema } from './validation'

const document = { schemaVersion: '0.1', updatedAt: '2026-12-30T20:55:00+08:00', ...snapshot }

describe('curated knowledge snapshot', () => {
  it('passes JSON Schema validation', () => {
    expect(validateSchema(document as never)).toEqual([])
  })

  it('has no dangling references, duplicate IDs or self-loop BOM edges', () => {
    expect(validateCuratedData(snapshot, legacyNodes)).toEqual([])
  })

  it('represents the bounded Stage 3B cooling vertical slice, not a whole-market BOM', () => {
    expect(curatedNodes).toHaveLength(18)
    expect(curatedBomEdges).toHaveLength(7)
    expect(curatedRelations).toHaveLength(15)
    expect(curatedCompanies).toHaveLength(9)
    expect(curatedSources).toHaveLength(14)
    expect(curatedEvidence).toHaveLength(15)
    expect(curatedTechRoutes).toHaveLength(2)
    expect(curatedLearningPaths.flatMap(p => p.steps)).toHaveLength(20)
    expect(curatedNodes.filter(n => n.kind === 'material')).toHaveLength(3)
    expect(curatedNodes.filter(n => n.kind === 'process')).toHaveLength(4)
    expect(curatedNodes.filter(n => n.kind === 'equipment')).toHaveLength(2)
    expect(curatedNodes.filter(n => n.kind === 'inspection')).toHaveLength(1)
  })

  it('keeps every curated source https and every curated node with a source/seed status', () => {
    expect(curatedSources.every(s => s.url.startsWith('https://'))).toBe(true)
    expect(curatedNodes.every(n => ['stage3a_seed', 'source_linked'].includes(n.reviewStatus))).toBe(true)
    expect(curatedNodes.every(n => n.evidenceIds.length > 0)).toBe(true)
  })

  it('marks both opportunities as non-conclusions with hypothesis evidence', () => {
    expect(curatedOpportunities).toHaveLength(2)
    for (const o of curatedOpportunities) {
      expect(o.isConclusion).toBe(false)
      expect(o.status).toBe('draft_hypothesis')
      expect(o.evidenceGrade).toBe('D')
      expect(Object.keys(o.questions)).toHaveLength(13)
      expect(o.assumptions.every(a => a.status === 'unverified')).toBe(true)
      expect(o.questions.supplyEvidence.evidenceIds).toEqual([])
      expect(o.questions.supplyEvidence.evidenceClass).toBe('unverified_hypothesis')
    }
    expect(curatedOpportunities[0].summary).toContain('不是推荐项目')
    expect(curatedOpportunities[1].summary).toContain('不是推荐项目')
  })

  it('keeps the Stage 3B process/equipment claims within their disclosed context', () => {
    const brazing = curatedRelations.find(r => r.id === 'rel.plate_hx.vacuum_brazing')
    const alternative = curatedRelations.find(r => r.id === 'rel.cold_plate.controlled_atmosphere')
    const furnace = curatedRelations.find(r => r.id === 'rel.vacuum_brazing.furnace')
    const diffusion = curatedRelations.find(r => r.id === 'rel.helium_inspect.uqd')
    expect(brazing?.evidenceIds).toContain('ev.vertiv.coolcenter.brazing')
    expect(alternative?.description).toContain('可能采用')
    expect(furnace?.context).toContain('不代表所有炉型')
    expect(diffusion?.confidence).toBe('low')
    expect(curatedEvidence.find(e => e.id === 'ev.vertiv.tcs.material_weld')?.notes).toContain('尚未人工逐字核对')
    expect(curatedEvidence.find(e => e.id === 'ev.consarc.vab_furnace')?.notes).toContain('不能据此概括')
  })

  it('does not mislabel company promotional material as independent fact', () => {
    const wayeal = curatedEvidence.find(e => e.id === 'ev.wayeal.helium_leak')
    const journal = curatedEvidence.find(e => e.id === 'ev.hpcwire.rack_power')
    expect(wayeal?.evidenceClass).toBe('company_disclosure')
    expect(wayeal?.confidence).toBe('low')
    expect(journal?.evidenceClass).toBe('industry_estimate')
  })
})

describe('legacy v1 migration', () => {
  it('preserves all 594 nodes and stable relationships', () => {
    expect(legacyNodes).toHaveLength(594)
    expect(new Set(legacyNodes.map(n => n.id)).size).toBe(594)
    expect(legacyNodes.filter(n => n.children.length > 0)).toHaveLength(145)
    expect(legacyNodes.filter(n => n.children.length === 0)).toHaveLength(449)
    expect(Math.max(...legacyNodes.map(n => n.depth))).toBe(5)
    expect(legacyNodes.filter(n => n.depth === 1)).toHaveLength(5)
  })

  it('keeps all old labels, leads and IDs unverified', () => {
    expect(validateLegacyMigration(legacyNodes, legacyCompanyLeads, legacyTechLeads)).toEqual([])
    expect(legacyNodes.every(n => n.evidenceStatus === 'legacy_unverified')).toBe(true)
    expect(legacyNodes.every(n => n.knowledgeLevel === 'label_only')).toBe(true)
    expect(legacyCompanyLeads).toHaveLength(98)
    expect(legacyTechLeads).toHaveLength(98)
    expect(legacyCompanyLeads.every(l => l.evidenceIds.length === 0)).toBe(true)
    expect(legacyTechLeads.every(l => l.evidenceIds.length === 0)).toBe(true)
  })

  it('is order-independent for a fixed path and does not use runtime n* IDs as stable IDs', () => {
    expect(legacyNodes.every(n => /^legacy\./.test(n.id))).toBe(true)
    expect(new Set(legacyNodes.map(n => n.id)).size).toBe(594)
    expect(legacyNodes.find(n => n.name === '半导体设备')?.id).toBe('legacy.hardware.2e45137899')
    const gpu = legacyNodes.find(n => n.name === 'GPU')
    expect(gpu?.id).toMatch(/^legacy\.[0-9a-f]{10}$/)
    expect(gpu?.legacyRuntimeId).toBe('n151')
  })
})
