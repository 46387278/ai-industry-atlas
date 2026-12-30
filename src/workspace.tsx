import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type MarkStatus = 'todo' | 'reading' | 'key' | 'verify'

export const markLabels: Record<MarkStatus, string> = {
  todo: '待读',
  reading: '在读',
  key: '重点',
  verify: '待验证',
}

export interface WorkspaceState {
  favorites: string[]
  marks: Record<string, MarkStatus>
  researchList: string[]
  compare: string[]
  completedSteps: Record<string, number[]>
}

const STORAGE_KEY = 'laminar.research.workspace.v1'
const EMPTY: WorkspaceState = { favorites: [], marks: {}, researchList: [], compare: [], completedSteps: {} }

function readState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter(x => typeof x === 'string') : [],
      marks: parsed.marks && typeof parsed.marks === 'object' ? parsed.marks : {},
      researchList: Array.isArray(parsed.researchList) ? parsed.researchList.filter(x => typeof x === 'string') : [],
      compare: Array.isArray(parsed.compare) ? parsed.compare.filter(x => typeof x === 'string').slice(0, 4) : [],
      completedSteps: parsed.completedSteps && typeof parsed.completedSteps === 'object' ? parsed.completedSteps : {},
    }
  } catch {
    return EMPTY
  }
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)]
}

interface WorkspaceContextValue {
  state: WorkspaceState
  toggleFavorite: (id: string) => void
  toggleResearch: (id: string) => void
  setMark: (id: string, status: MarkStatus | '') => void
  toggleCompare: (id: string) => boolean
  removeCompare: (id: string) => void
  toggleStep: (pathId: string, order: number) => void
  isStepDone: (pathId: string, order: number) => boolean
  importState: (raw: string) => boolean
  reset: () => void
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(readState)
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* storage may be disabled; the UI still works in memory */ }
  }, [state])

  const value = useMemo<WorkspaceContextValue>(() => ({
    state,
    toggleFavorite(id) {
      setState(s => ({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter(x => x !== id) : [...s.favorites, id] }))
    },
    toggleResearch(id) {
      setState(s => ({ ...s, researchList: s.researchList.includes(id) ? s.researchList.filter(x => x !== id) : [...s.researchList, id] }))
    },
    setMark(id, status) {
      setState(s => {
        const marks = { ...s.marks }
        if (status) marks[id] = status
        else delete marks[id]
        return { ...s, marks }
      })
    },
    toggleCompare(id) {
      if (state.compare.includes(id)) {
        setState(s => ({ ...s, compare: s.compare.filter(x => x !== id) }))
        return true
      }
      if (state.compare.length >= 4) return false
      setState(s => ({ ...s, compare: [...s.compare, id] }))
      return true
    },
    removeCompare(id) { setState(s => ({ ...s, compare: s.compare.filter(x => x !== id) })) },
    toggleStep(pathId, order) {
      setState(s => {
        const current = s.completedSteps[pathId] ?? []
        return { ...s, completedSteps: { ...s.completedSteps, [pathId]: current.includes(order) ? current.filter(n => n !== order) : unique([...current, order]).sort((a, b) => a - b) } }
      })
    },
    isStepDone: (pathId, order) => (state.completedSteps[pathId] ?? []).includes(order),
    importState(raw) {
      try {
        const data = JSON.parse(raw) as Partial<WorkspaceState>
        if (!data || typeof data !== 'object') return false
        const next: WorkspaceState = {
          favorites: Array.isArray(data.favorites) ? data.favorites.filter(x => typeof x === 'string') : [],
          marks: data.marks && typeof data.marks === 'object' ? data.marks as Record<string, MarkStatus> : {},
          researchList: Array.isArray(data.researchList) ? data.researchList.filter(x => typeof x === 'string') : [],
          compare: Array.isArray(data.compare) ? data.compare.filter(x => typeof x === 'string').slice(0, 4) : [],
          completedSteps: data.completedSteps && typeof data.completedSteps === 'object' ? data.completedSteps : {},
        }
        setState(next)
        return true
      } catch { return false }
    },
    reset() { setState(EMPTY) },
  }), [state])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider')
  return ctx
}

export function workspaceExport(state: WorkspaceState): string {
  return JSON.stringify({ exportedAt: new Date().toISOString(), format: 'laminar-workspace-v1', ...state }, null, 2)
}
