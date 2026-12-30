import { describe, expect, it } from 'vitest'
import { resolveEntity, searchAll, searchIndex } from './search'

describe('global search', () => {
  it('indexes legacy nodes, curated nodes, companies, opportunities and routes', () => {
    expect(searchIndex.filter(i => i.status === 'legacy')).toHaveLength(593)
    expect(searchIndex.filter(i => i.type === 'company')).toHaveLength(9)
    expect(searchIndex.filter(i => i.type === 'opportunity')).toHaveLength(2)
    expect(searchIndex.filter(i => i.type === 'route')).toHaveLength(2)
  })

  it('finds a company by its Chinese name and a route by route name', () => {
    expect(searchAll('皖仪').some(x => x.type === 'company' && x.id === 'co.wayeal')).toBe(true)
    expect(searchAll('冷板式').some(x => x.type === 'route' && x.id === 'route.direct_to_chip')).toBe(true)
  })

  it('finds old ASML editorial leads but marks them legacy/unverified', () => {
    const hits = searchAll('ASML').filter(x => x.type === 'node')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.every(x => x.status === 'legacy')).toBe(true)
    expect(hits.some(x => x.title === '光刻设备')).toBe(true)
  })

  it('finds curated CDU and cold plate nodes', () => {
    expect(searchAll('CDU').some(x => x.id === 'module.cdu' && x.status === 'curated')).toBe(true)
    expect(searchAll('冷板').some(x => x.id === 'component.cold_plate' && x.status === 'curated')).toBe(true)
  })

  it('finds the Stage 3B material/process/equipment/inspection nodes and new suppliers', () => {
    expect(searchAll('真空钎焊').some(x => x.id === 'process.vacuum_brazing')).toBe(true)
    expect(searchAll('氦质谱').some(x => x.id === 'inspection.helium_leak_testing')).toBe(true)
    expect(searchAll('中科科仪').some(x => x.type === 'company' && x.id === 'co.kyky')).toBe(true)
    expect(searchAll('CONSARC').some(x => x.type === 'company' && x.id === 'co.consarc')).toBe(true)
    expect(searchAll('钎焊与氦质谱检漏').some(x => x.type === 'opportunity' && x.id === 'opp.liquid_cooling_brazing_leak_service.draft')).toBe(true)
  })

  it('resolves ids into node/company/route targets for the comparison basket', () => {
    expect(resolveEntity('module.cdu')?.type).toBe('节点')
    expect(resolveEntity('co.staubli')?.type).toBe('企业')
    expect(resolveEntity('route.direct_to_chip')?.type).toBe('技术路线')
    expect(resolveEntity('missing')).toBeNull()
  })
})
