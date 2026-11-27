const fs = require('fs')
const path = require('path')
const { Cite } = require('@citation-js/core')
require('@citation-js/plugin-bibtex')

const catalogPath = path.join(__dirname, '..', 'public', 'lasd-publications.bib')
const referencePath = path.join(__dirname, 'publication-author-reference.json')
const catalog = new Cite(fs.readFileSync(catalogPath, 'utf8')).data
const reference = JSON.parse(fs.readFileSync(referencePath, 'utf8'))
const expectedById = new Map(reference.records.map((record) => [record.id, record]))
const catalogIds = new Set(catalog.map((entry) => entry.id))
const errors = []
const formatAuthorName = (author) => [
  author.given,
  author['non-dropping-particle'],
  author.family,
  author['dropping-particle']
].filter(Boolean).join(' ')

for (const entry of catalog) {
  const expected = expectedById.get(entry.id)
  if (!expected) {
    errors.push(`${entry.id}: missing from the verified author reference`)
    continue
  }

  const authors = (entry.author || []).map(formatAuthorName)
  if (JSON.stringify(authors) !== JSON.stringify(expected.authors)) {
    errors.push(`${entry.id}: expected "${expected.authors.join(' | ')}", found "${authors.join(' | ')}"`)
  }

  if (!(entry.URL || entry.url)) errors.push(`${entry.id}: source link is missing from the BibTeX entry`)
}

for (const expected of reference.records) {
  if (!catalogIds.has(expected.id)) errors.push(`${expected.id}: verified publication is missing from the catalog`)
}

if (reference.records.length !== catalog.length) {
  errors.push(`reference has ${reference.records.length} records but catalog has ${catalog.length}`)
}

if (errors.length) {
  console.error(`Publication name check failed:\n- ${errors.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log(`Publication name check passed (${catalog.length} records with source links).`)
}
