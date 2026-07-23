/**
 * Risk methodology CSV import
 * Expected CSV format:
 * likelihood,impact,score,rating
 * 1,1,1,Low
 * 1,2,2,Low
 * ...
 * OR a simple thresholds CSV:
 * max_score,rating,color
 * 4,Low,#86EFAC
 * 9,Medium,#FDE68A
 * 17,High,#FB923C
 * 25,Critical,#F87171
 */

export type ImportedThreshold = {
  max:    number
  rating: string
  color?: string
}

export type CSVImportResult = {
  ok:         boolean
  thresholds: ImportedThreshold[]
  errors:     string[]
  warnings:   string[]
}

export function parseRiskMethodologyCSV(csvText: string): CSVImportResult {
  const errors:   string[] = []
  const warnings: string[] = []
  const thresholds: ImportedThreshold[] = []

  const lines = csvText.trim().split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) {
    return { ok:false, thresholds:[], errors:['CSV must have a header row and at least one data row'], warnings:[] }
  }

  const header = lines[0].toLowerCase().split(',').map(h => h.trim())

  // Detect format
  if (header.includes('max_score') || header.includes('max score')) {
    // Thresholds format
    const maxIdx    = header.indexOf('max_score') !== -1 ? header.indexOf('max_score') : header.indexOf('max score')
    const ratingIdx = header.indexOf('rating')
    const colorIdx  = header.indexOf('color')

    if (maxIdx === -1 || ratingIdx === -1) {
      return { ok:false, thresholds:[], errors:['CSV must have max_score and rating columns'], warnings:[] }
    }

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim())
      const max  = parseInt(cols[maxIdx])
      if (isNaN(max)) { errors.push(`Row ${i+1}: max_score "${cols[maxIdx]}" is not a number`); continue }
      thresholds.push({
        max,
        rating: cols[ratingIdx] || `Level ${i}`,
        color:  colorIdx !== -1 ? cols[colorIdx] : undefined,
      })
    }
  } else if (header.includes('likelihood') && header.includes('impact')) {
    // Matrix format — derive thresholds from score range
    const scoreIdx = header.indexOf('score')
    const ratingIdx = header.indexOf('rating')
    if (scoreIdx === -1 || ratingIdx === -1) {
      return { ok:false, thresholds:[], errors:['Matrix CSV must have score and rating columns'], warnings:[] }
    }
    const ratingMap = new Map<string, number>()
    for (let i = 1; i < lines.length; i++) {
      const cols   = lines[i].split(',').map(c => c.trim())
      const score  = parseInt(cols[scoreIdx])
      const rating = cols[ratingIdx]
      if (isNaN(score)) continue
      const current = ratingMap.get(rating) || 0
      if (score > current) ratingMap.set(rating, score)
    }
    ratingMap.forEach((max, rating) => thresholds.push({ max, rating }))
    thresholds.sort((a, b) => a.max - b.max)
    warnings.push('Thresholds derived from matrix — review before saving')
  } else {
    return { ok:false, thresholds:[], errors:['Unrecognised CSV format. Expected columns: max_score,rating OR likelihood,impact,score,rating'], warnings:[] }
  }

  if (thresholds.length === 0) {
    return { ok:false, thresholds:[], errors:[...errors, 'No valid thresholds found in CSV'], warnings }
  }

  return { ok: errors.length === 0, thresholds, errors, warnings }
}
