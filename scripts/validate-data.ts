import {
  curatedCompanies,
  curatedEvidence,
  curatedMarketSignals,
  curatedNodes,
  curatedOfferings,
  curatedOpportunities,
  curatedRelations,
  curatedBomEdges,
  curatedSources,
  curatedTechRoutes,
  curatedLearningPaths,
  legacyCompanyLeads,
  legacyNodes,
  legacyTechLeads,
  snapshot,
} from '../src/data'
import { validateCuratedData, validateLegacyMigration, validateSchema } from '../src/lib/validation'

const document = { schemaVersion: '0.1', updatedAt: '2026-12-30T20:55:00+08:00', ...snapshot }
const schemaErrors = validateSchema(document as never)
const curatedErrors = validateCuratedData(snapshot, legacyNodes)
const legacyErrors = validateLegacyMigration(legacyNodes, legacyCompanyLeads, legacyTechLeads)

const summary = {
  schemaValid: schemaErrors.length === 0,
  legacy: { nodes: legacyNodes.length, companyLeads: legacyCompanyLeads.length, techLeads: legacyTechLeads.length },
  curated: {
    nodes: curatedNodes.length,
    relations: curatedRelations.length,
    bomEdges: curatedBomEdges.length,
    companies: curatedCompanies.length,
    offerings: curatedOfferings.length,
    techRoutes: curatedTechRoutes.length,
    marketSignals: curatedMarketSignals.length,
    evidence: curatedEvidence.length,
    sources: curatedSources.length,
    opportunities: curatedOpportunities.length,
    learningPaths: curatedLearningPaths.length,
    learningSteps: curatedLearningPaths.reduce((n, p) => n + p.steps.length, 0),
  },
  errors: { schema: schemaErrors, curated: curatedErrors, legacy: legacyErrors },
}
console.log(JSON.stringify(summary, null, 2))
if (schemaErrors.length + curatedErrors.length + legacyErrors.length > 0) process.exit(1)
