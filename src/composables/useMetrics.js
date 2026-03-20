/**
 * Calcula todas las métricas derivadas a partir del array de filas del Excel.
 * Todas las funciones son puras — sin efectos secundarios.
 */

// ── KPIs Globales ─────────────────────────────────────────────────────────────

export function computeKpis(rows) {
  const totalAccesos    = sum(rows, 'Accesos')
  const totalCompletados = sum(rows, 'Completados')
  const totalTiempoMins = sum(rows, 'Tiempo (mins)')
  const totalContenidos = rows.filter(r => r['Accesos'] > 0).length

  const completionPct = totalAccesos > 0
    ? (totalCompletados / totalAccesos) * 100
    : 0

  const totalHoras = totalTiempoMins / 60

  // Engagement score: promedio ponderado (Likes + Favs) / Accesos → escala 0–10
  const engagementScore = computeEngagementScore(rows)

  return {
    totalAccesos,
    totalCompletados,
    completionPct,
    totalHoras,
    totalContenidos,
    engagementScore,
  }
}

function computeEngagementScore(rows) {
  const withAccesos = rows.filter(r => r['Accesos'] > 0)
  if (withAccesos.length === 0) return 0

  const ratios = withAccesos.map(r => {
    const engagement = (r['Likes'] + r['Favs']) / r['Accesos']
    return engagement
  })

  const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length
  // Normalizar a escala 0–10 asumiendo que un ratio de 1.0 = score 10
  const score = Math.min(avg * 10, 10)
  return Math.round(score * 10) / 10
}

// ── Distribución por Tipo ─────────────────────────────────────────────────────

export function computeByType(rows) {
  const map = {}

  rows.forEach(r => {
    const tipo = r['Tipo'] || 'OTRO'
    if (!map[tipo]) {
      map[tipo] = { tipo, count: 0, accesos: 0, completados: 0, tiempoMins: 0 }
    }
    map[tipo].count++
    map[tipo].accesos     += r['Accesos']
    map[tipo].completados += r['Completados']
    map[tipo].tiempoMins  += r['Tiempo (mins)']
  })

  return Object.values(map)
    .map(t => ({
      ...t,
      completionPct: t.accesos > 0 ? (t.completados / t.accesos) * 100 : 0,
      tiempoMedio: t.count > 0 ? t.tiempoMins / t.count : 0,
    }))
    .sort((a, b) => b.accesos - a.accesos)
}

// ── Top Contenidos ────────────────────────────────────────────────────────────

export function computeTopByAccesos(rows, limit = 10) {
  return [...rows]
    .sort((a, b) => b['Accesos'] - a['Accesos'])
    .slice(0, limit)
}

export function computeTopByCompletion(rows, minAccesos = 10, limit = 10) {
  return [...rows]
    .filter(r => r['Accesos'] >= minAccesos)
    .sort((a, b) => b['Completados %'] - a['Completados %'])
    .slice(0, limit)
}

export function computeTopByTiempo(rows, limit = 10) {
  return [...rows]
    .sort((a, b) => b['Tiempo (mins)'] - a['Tiempo (mins)'])
    .slice(0, limit)
}

export function computeTopByEngagement(rows, limit = 10) {
  return [...rows]
    .sort((a, b) => (b['Likes'] + b['Favs']) - (a['Likes'] + a['Favs']))
    .slice(0, limit)
}

// ── Agrupación por Ruta (Treemap) ─────────────────────────────────────────────

/**
 * Construye el árbol de categorías desde la columna Ruta.
 * Estructura: Documentación/[L1]/[L2]/[L3]/...
 * → split("/")[0] = ignorar (siempre "Documentación")
 * → split("/")[1] = nivel 1
 * → split("/")[2] = nivel 2
 * → split("/")[3] = nivel 3
 */
export function computeCategoryTree(rows) {
  const tree = {}

  rows.forEach(r => {
    const ruta = r['Ruta']
    if (!ruta) return

    const parts = String(ruta).split('/').map(p => p.trim()).filter(Boolean)
    // parts[0] = "Documentación" → ignorar
    const l1 = parts[1] || 'SIN CATEGORÍA'
    const l2 = parts[2] || null
    const l3 = parts[3] || null

    if (!tree[l1]) tree[l1] = { name: l1, accesos: 0, completados: 0, count: 0, children: {} }
    tree[l1].accesos     += r['Accesos']
    tree[l1].completados += r['Completados']
    tree[l1].count++

    if (l2) {
      if (!tree[l1].children[l2]) {
        tree[l1].children[l2] = { name: l2, accesos: 0, completados: 0, count: 0, children: {} }
      }
      tree[l1].children[l2].accesos     += r['Accesos']
      tree[l1].children[l2].completados += r['Completados']
      tree[l1].children[l2].count++

      if (l3) {
        if (!tree[l1].children[l2].children[l3]) {
          tree[l1].children[l2].children[l3] = { name: l3, accesos: 0, completados: 0, count: 0, children: {} }
        }
        tree[l1].children[l2].children[l3].accesos     += r['Accesos']
        tree[l1].children[l2].children[l3].completados += r['Completados']
        tree[l1].children[l2].children[l3].count++
      }
    }
  })

  return Object.values(tree).map(node => ({
    ...node,
    completionPct: node.accesos > 0 ? (node.completados / node.accesos) * 100 : 0,
    children: Object.values(node.children).map(child => ({
      ...child,
      completionPct: child.accesos > 0 ? (child.completados / child.accesos) * 100 : 0,
      children: Object.values(child.children).map(sub => ({
        ...sub,
        completionPct: sub.accesos > 0 ? (sub.completados / sub.accesos) * 100 : 0,
        children: [],
      })).sort((a, b) => b.accesos - a.accesos),
    })).sort((a, b) => b.accesos - a.accesos),
  })).sort((a, b) => b.accesos - a.accesos)
}

// ── Completion por Categoría (Barras apiladas) ────────────────────────────────

export function computeCompletionByCategory(rows) {
  const map = {}

  rows.forEach(r => {
    const ruta = r['Ruta']
    const parts = ruta ? String(ruta).split('/').map(p => p.trim()).filter(Boolean) : []
    const cat = parts[1] || 'SIN CATEGORÍA'

    if (!map[cat]) map[cat] = { categoria: cat, accesos: 0, completados: 0 }
    map[cat].accesos     += r['Accesos']
    map[cat].completados += r['Completados']
  })

  return Object.values(map)
    .map(c => ({
      ...c,
      completionPct: c.accesos > 0 ? (c.completados / c.accesos) * 100 : 0,
      noCompletadosPct: c.accesos > 0 ? ((c.accesos - c.completados) / c.accesos) * 100 : 0,
    }))
    .sort((a, b) => b.accesos - a.accesos)
}

// ── Util ──────────────────────────────────────────────────────────────────────

function sum(rows, key) {
  return rows.reduce((acc, r) => acc + (r[key] || 0), 0)
}
