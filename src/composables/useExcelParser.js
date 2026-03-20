import { read, utils } from 'xlsx'

/**
 * Parsea el archivo .xlsx de Engage.
 * Estructura fija: cabeceras en fila 6 (índice 5), metadatos en filas 2-3.
 */
export function useExcelParser() {
  function parseFile(file) {
    return new Promise((resolve, reject) => {
      if (!file.name.endsWith('.xlsx')) {
        reject(new Error('FORMAT_ERROR'))
        return
      }

      const reader = new FileReader()

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result)
          const workbook = read(data, { type: 'array' })
          const sheet = workbook.Sheets[workbook.SheetNames[0]]
          const raw = utils.sheet_to_json(sheet, { header: 1, defval: null })

          // Extraer metadatos de filas 2 y 3 (índices 1 y 2)
          const clientName = extractMeta(raw, 1)
          const reportDate = extractMeta(raw, 2)

          // Cabeceras en fila 6 (índice 5)
          const headers = raw[5]
          if (!headers || headers.length === 0) {
            reject(new Error('FORMAT_MISMATCH'))
            return
          }

          // Normalizar cabeceras → claves JS
          const keyMap = buildKeyMap(headers)

          // Validar columnas clave
          const requiredKeys = ['Nombre', 'Tipo', 'Accesos', 'Completados']
          const missingKey = requiredKeys.find(k => keyMap[k] === undefined)
          if (missingKey) {
            reject(new Error('FORMAT_MISMATCH'))
            return
          }

          // Datos desde fila 7 (índice 6)
          const rows = []
          for (let i = 6; i < raw.length; i++) {
            const row = raw[i]
            if (!row) continue

            const obj = {}
            headers.forEach((h, idx) => {
              if (h !== null && h !== undefined) {
                obj[h] = row[idx] ?? null
              }
            })

            // Filtrar filas sin accesos
            if (obj['Accesos'] === null || obj['Accesos'] === undefined) continue
            if (typeof obj['Accesos'] === 'string' && obj['Accesos'].trim() === '') continue

            // Normalizar Completados % (decimal → porcentaje)
            if (obj['Completados %'] !== null && obj['Completados %'] !== undefined) {
              const val = parseFloat(obj['Completados %'])
              obj['Completados %'] = isNaN(val) ? 0 : val * 100
            } else {
              obj['Completados %'] = 0
            }

            // Normalizar tipos numéricos
            obj['Accesos']      = toNum(obj['Accesos'])
            obj['Completados']  = toNum(obj['Completados'])
            obj['Tiempo (mins)']= toNum(obj['Tiempo (mins)'])
            obj['Tiempo medio'] = toNum(obj['Tiempo medio'])
            obj['Likes']        = toNum(obj['Likes'])
            obj['Favs']         = toNum(obj['Favs'])
            obj['Comentarios']  = toNum(obj['Comentarios'])
            obj['Descargas']    = toNum(obj['Descargas'])
            obj['Compartidos']  = toNum(obj['Compartidos'])
            obj['Valoración media'] = toNum(obj['Valoración media'])

            // Normalizar tipo a mayúsculas
            if (obj['Tipo']) obj['Tipo'] = String(obj['Tipo']).toUpperCase().trim()

            rows.push(obj)
          }

          resolve({ rows, clientName, reportDate })
        } catch (err) {
          reject(new Error('FORMAT_MISMATCH'))
        }
      }

      reader.onerror = () => reject(new Error('READ_ERROR'))
      reader.readAsArrayBuffer(file)
    })
  }

  return { parseFile }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function extractMeta(raw, rowIndex) {
  const row = raw[rowIndex]
  if (!row) return ''
  // Busca el primer valor no nulo en la fila
  const val = row.find(cell => cell !== null && cell !== undefined && String(cell).trim() !== '')
  return val ? String(val).trim() : ''
}

function buildKeyMap(headers) {
  const map = {}
  headers.forEach((h, i) => {
    if (h !== null && h !== undefined) map[String(h).trim()] = i
  })
  return map
}

function toNum(val) {
  if (val === null || val === undefined) return 0
  const n = Number(val)
  return isNaN(n) ? 0 : n
}
