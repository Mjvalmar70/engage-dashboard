import { reactive } from 'vue'
import {
  computeKpis,
  computeByType,
  computeTopByAccesos,
  computeTopByCompletion,
  computeTopByTiempo,
  computeTopByEngagement,
  computeCategoryTree,
  computeCompletionByCategory,
} from '../composables/useMetrics.js'

// Estados posibles: 'empty' | 'loading' | 'ready' | 'error'
export const store = reactive({
  status: 'empty',
  errorMessage: '',

  // Metadatos del Excel
  clientName: '',
  reportDate: '',

  // Datos raw
  rows: [],

  // Métricas calculadas
  kpis: null,
  byType: [],
  tops: {
    accesos: [],
    completion: [],
    tiempo: [],
    engagement: [],
  },
  categoryTree: [],
  completionByCategory: [],
})

export function loadData({ rows, clientName, reportDate }) {
  store.rows         = rows
  store.clientName   = clientName
  store.reportDate   = reportDate

  store.kpis                   = computeKpis(rows)
  store.byType                 = computeByType(rows)
  store.tops.accesos           = computeTopByAccesos(rows)
  store.tops.completion        = computeTopByCompletion(rows)
  store.tops.tiempo            = computeTopByTiempo(rows)
  store.tops.engagement        = computeTopByEngagement(rows)
  store.categoryTree           = computeCategoryTree(rows)
  store.completionByCategory   = computeCompletionByCategory(rows)

  store.status = 'ready'
}

export function resetStore() {
  store.status             = 'empty'
  store.errorMessage       = ''
  store.clientName         = ''
  store.reportDate         = ''
  store.rows               = []
  store.kpis               = null
  store.byType             = []
  store.tops               = { accesos: [], completion: [], tiempo: [], engagement: [] }
  store.categoryTree       = []
  store.completionByCategory = []
}
