const STOP_WORDS = new Set([
  'this',
  'that',
  'with',
  'from',
  'your',
  'have',
  'will',
  'and',
  'the',
  'for',
  'are',
  'you',
  'our',
  'their',
  'they',
  'them',
  'who',
  'what',
  'when',
  'where',
  'which',
  'into',
  'over',
  'more',
  'most',
  'also',
  'than',
  'then',
  'been',
  'being',
  'were',
  'was',
  'has',
  'had',
  'but',
  'not',
  'can',
  'all',
  'any',
  'use',
  'using',
  'used',
  'work',
  'works',
  'working',
  'role',
  'team',
  'teams',
  'years',
  'year',
  'strong',
  'plus',
  'experience',
  'designer',
  'design',
])

export const ACTION_VERBS = [
  'Led',
  'Built',
  'Launched',
  'Designed',
  'Shipped',
  'Improved',
  'Optimized',
  'Scaled',
  'Drove',
  'Delivered',
  'Partnered',
  'Reduced',
  'Increased',
]

function asText(value) {
  return typeof value === 'string' ? value : ''
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

export function resumeToText(data = {}) {
  const parts = [
    asText(data.firstName),
    asText(data.lastName),
    asText(data.title),
    asText(data.summary),
    asText(data.skills),
    asText(data.certifications),
    asText(data.languages),
    ...asArray(data.experience).flatMap((item) => [
      asText(item?.company),
      asText(item?.role),
      asText(item?.description),
    ]),
    ...asArray(data.education).flatMap((item) => [
      asText(item?.institution),
      asText(item?.degree),
      asText(item?.field),
    ]),
    ...asArray(data.projects).flatMap((item) => [
      asText(item?.name),
      asText(item?.description),
      asText(item?.tech),
    ]),
  ]

  return parts.join(' ').toLowerCase()
}

export function computeAtsScore(data = {}) {
  const text = resumeToText(data)
  const words = text.split(/\s+/).filter(Boolean).length
  const actionHits = ACTION_VERBS.filter((verb) => text.includes(verb.toLowerCase())).length
  const descriptions = asArray(data.experience)
    .flatMap((item) => asText(item?.description).split('\n'))
    .join(' ')
  const quantified = (descriptions.match(/\d+%|\d+\+|\$\d+|\b\d{2,}\b/g) || []).length
  const skills = asText(data.skills)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean).length
  const hasContact = Boolean(data.email && data.phone && data.location)

  let score = 42
  if (hasContact) score += 8
  score += Math.min(skills * 2, 12)
  score += Math.min(actionHits * 3, 15)
  score += Math.min(quantified * 4, 12)
  score += asText(data.summary).length > 80 ? 6 : 2
  score += asArray(data.experience).length >= 2 ? 5 : 2
  if (words > 260 && words < 720) score += 4
  score = Math.max(35, Math.min(98, Math.round(score)))

  return {
    score,
    breakdown: [
      { label: 'Contact & links', val: hasContact ? 100 : 60 },
      { label: 'Keyword strength', val: Math.min(60 + skills * 3, 98) },
      { label: 'Action & impact', val: Math.min(45 + actionHits * 5 + quantified * 6, 98) },
      { label: 'Readability', val: asText(data.summary).length > 80 ? 92 : 76 },
    ],
    quantified,
    actionHits,
  }
}

export function extractKeywords(text = '') {
  const words = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)

  const freq = {}
  for (const word of words) {
    if (word.length < 4 || STOP_WORDS.has(word)) continue
    freq[word] = (freq[word] || 0) + 1
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word)
}

export function computeJobMatch(data = {}, jobDescription = '') {
  const text = resumeToText(data)
  const keywords = extractKeywords(jobDescription)
  const unique = [...new Set(keywords)].slice(0, 24)
  const matched = unique.filter((keyword) => text.includes(keyword))
  const missing = unique.filter((keyword) => !text.includes(keyword))
  const pct = unique.length ? Math.round((matched.length / unique.length) * 100) : 0

  return {
    pct: Math.min(98, pct || 0),
    matched,
    missing,
  }
}
