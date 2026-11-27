const fs = require('fs')
const path = require('path')
const { Cite } = require('@citation-js/core')
require('@citation-js/plugin-bibtex')

const catalogPath = path.join(__dirname, '..', 'public', 'lasd-publications.bib')
const referencePath = path.join(__dirname, 'publication-author-reference.json')
const catalog = new Cite(fs.readFileSync(catalogPath, 'utf8')).data
const reference = JSON.parse(fs.readFileSync(referencePath, 'utf8'))
const expectedById = new Map(reference.records.map((record) => [record.id, record]))
const requestQueues = new Map()

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

function normalizedAuthors(authors) {
  return authors.map((author) => [
    author.given,
    author['non-dropping-particle'],
    author.family,
    author['dropping-particle']
  ].filter(Boolean).join(' ').normalize('NFC').replace(/\s+/g, ' ').trim())
}

function accentFold(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/\s+/g, ' ').trim()
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character])
}

function decodeHtml(value) {
  const namedEntities = {
    amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ',
    auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü',
    szlig: 'ß', eacute: 'é', Eacute: 'É', aacute: 'á', Aacute: 'Á',
    iacute: 'í', Iacute: 'Í', oacute: 'ó', Oacute: 'Ó', uacute: 'ú', Uacute: 'Ú',
    ntilde: 'ñ', Ntilde: 'Ñ', ccedil: 'ç', Ccedil: 'Ç', egrave: 'è', agrave: 'à'
  }
  return value
    .replace(/&#(\d+);/g, (_, decimal) => String.fromCodePoint(Number(decimal)))
    .replace(/&#x([\da-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&([a-z]+);/gi, (entity, name) => namedEntities[name] ?? entity)
}

function htmlMetaValues(html, wantedNames) {
  const values = []
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0]
    const name = tag.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase()
    if (!name || !wantedNames.has(name)) continue
    const content = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1]
    if (content) values.push(decodeHtml(content).trim())
  }
  return values
}

async function fetchText(url, minimumDelay = 0) {
  const host = new URL(url).host
  const previous = requestQueues.get(host) || Promise.resolve()
  let release
  const current = new Promise((resolve) => { release = resolve })
  requestQueues.set(host, previous.then(() => current))
  await previous
  if (minimumDelay) await delay(minimumDelay)

  try {
    let lastError
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await fetch(url, {
          headers: { 'User-Agent': 'LASD-publications-source-check/1.0', Accept: 'text/html,application/x-bibtex,application/json;q=0.9,*/*;q=0.5' },
          signal: AbortSignal.timeout(15000)
        })
        if (response.status === 429 || response.status >= 500) {
          lastError = new Error(`HTTP ${response.status}`)
          await delay(1000 * (attempt + 1))
          continue
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return await response.text()
      } catch (error) {
        lastError = error
        if (attempt < 2) await delay(500 * (attempt + 1))
      }
    }
    throw lastError || new Error('request failed')
  } finally {
    release()
  }
}

function annalsDoi(url) {
  const match = url.match(/Volume_(\d+)\/drp\/(\d+)\.html/i)
  if (!match) return null
  const yearByVolume = { 11: 2017, 15: 2018, 18: 2019, 21: 2020 }
  const year = yearByVolume[Number(match[1])]
  return year ? `10.15439/${year}F${match[2]}` : null
}

function sourceDoi(entry, url) {
  const fromEntry = (entry.DOI || '').replace(/\\_/g, '_').replace(/\\/g, '').trim()
  if (fromEntry) return fromEntry
  return url.match(/doi\.org\/(10\.\d{4,9}\/[^?#]+)/i)?.[1]?.replace(/%5C_?/gi, '_').replace(/\\_/g, '_') || annalsDoi(url)
}

async function authorsFromDoi(doi) {
  const endpoint = `https://api.crossref.org/works/${encodeURIComponent(doi)}`
  const text = await fetchText(endpoint, 1000)
  const data = JSON.parse(text)
  const authors = data.message?.author
  if (!authors?.length) throw new Error('Crossref returned no author list')
  return authors.map((author) => [author.given, author.prefix, author.family, author.suffix].filter(Boolean).join(' '))
}

function normalizeTitle(title) {
  return (title || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

async function crossrefRecordForTitle(title) {
  const query = encodeURIComponent(title)
  const text = await fetchText(`https://api.crossref.org/works?query.title=${query}&rows=5`, 1000)
  const items = JSON.parse(text).message?.items || []
  const normalizedTitle = normalizeTitle(title)
  const record = items.find((item) => normalizeTitle(item.title?.[0]) === normalizedTitle)
  if (!record?.DOI || !record.author?.length) {
    throw new Error('Crossref had no exact-title record with authors')
  }
  return record
}

async function authorsFromAcmEntry(entry, doi) {
  const record = doi ? null : await crossrefRecordForTitle(entry.title)
  const resolvedDoi = doi || record.DOI
  try {
    return await authorsFromPage(`https://dl.acm.org/doi/${resolvedDoi}`)
  } catch {
    const authors = record?.author || (await (async () => {
      const text = await fetchText(`https://api.crossref.org/works/${encodeURIComponent(resolvedDoi)}`, 1000)
      return JSON.parse(text).message?.author || []
    })())
    if (!authors.length) throw new Error(`ACM record ${resolvedDoi} did not expose authors`)
    return authors.map((author) => [author.given, author.prefix, author.family, author.suffix].filter(Boolean).join(' '))
  }
}

async function authorsFromPage(url) {
  const html = await fetchText(url, 150)
  const authorNames = htmlMetaValues(html, new Set([
    'citation_author',
    'dc.creator',
    'dcterms.creator'
  ]))
  if (!authorNames.length) throw new Error('source page contained no recognized author metadata')
  return authorNames
}

async function authorsFromDblp(url) {
  const key = new URL(url).pathname.replace(/^\/rec\//, '').replace(/\/$/, '')
  const xmlUrl = `https://dblp.org/rec/bibtex/${key}.xml`
  const xml = await fetchText(xmlUrl, 1200)
  const authors = [...xml.matchAll(/<author\b[^>]*>([\s\S]*?)<\/author>/gi)]
    .map((match) => decodeHtml(match[1].replace(/<[^>]*>/g, '')).trim())
    .filter(Boolean)
  if (!authors.length) throw new Error('DBLP XML response had no author list')
  return authors
}

async function authorsFromAis(url) {
  const html = await fetchText(url, 150)
  const authorNames = htmlMetaValues(html, new Set([
    'citation_author',
    'dc.creator',
    'dcterms.creator'
  ]))
  if (authorNames.length) return authorNames

  // Digital Commons pages often publish authors in the visible “Presenter
  // Information” section without citation_author meta tags.
  const presenterSection = html.match(/Presenter Information([\s\S]*?)\bAbstract\b/i)?.[1]
  const visibleAuthors = (presenterSection || '')
    .match(/<a\b[^>]*>([\s\S]*?)<\/a>/gi) || []
  const names = visibleAuthors
    .map((anchor) => decodeHtml(anchor.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim().split(/\s*,\s*/, 1)[0].trim())
    .filter((name) => name && !/^(follow|presenter information)$/i.test(name))
  if (!names.length) throw new Error('AIS page contained no readable authors in Presenter Information')
  return names
}

async function liveAuthors(entry) {
  const url = entry.URL || entry.url
  if (!url) throw new Error('BibTeX record has no source URL')
  const host = new URL(url).hostname.toLowerCase()
  const doi = sourceDoi(entry, url)

  if (/\b(?:ACM|SIGAPP)\b/i.test(entry.booktitle || entry['container-title'] || '')) {
    return authorsFromAcmEntry(entry, doi)
  }

  if (host === 'dblp.org' || host.endsWith('.dblp.org')) {
    try {
      return await authorsFromDblp(url)
    } catch (error) {
      if (doi) return authorsFromDoi(doi)
      try {
        return await authorsFromPage(url)
      } catch {
        throw error
      }
    }
  }

  if (host === 'aisel.aisnet.org') {
    try {
      return await authorsFromAis(url)
    } catch (error) {
      if (doi) return authorsFromDoi(doi)
      throw error
    }
  }

  if (doi) {
    try {
      return await authorsFromPage(url)
    } catch {
      return authorsFromDoi(doi)
    }
  }

  throw new Error(`no live source adapter for ${host}`)
}

async function verifyEntry(entry) {
  const bibNames = normalizedAuthors(entry.author || [])
  const details = {
    id: entry.id,
    title: entry.title || entry['container-title'] || entry.id,
    url: entry.URL || entry.url || '',
    bib: bibNames
  }
  const expected = expectedById.get(entry.id)
  if (!expected) return { ...details, status: 'UNVERIFIED', message: 'no saved-name reference entry' }

  try {
    const actual = await liveAuthors(entry)
    const sourceNames = actual.map((name) => name.normalize('NFC').replace(/\s+/g, ' ').trim())
    if (JSON.stringify(sourceNames) === JSON.stringify(bibNames)) {
      return { ...details, status: 'MATCH', source: sourceNames }
    }

    const accentOnly = sourceNames.length === bibNames.length && sourceNames.every((name, index) => accentFold(name) === accentFold(bibNames[index]))
    return {
      status: accentOnly ? 'REVIEW-ACCENTS' : 'MISMATCH',
      ...details,
      source: sourceNames
    }
  } catch (error) {
    return { ...details, status: 'UNVERIFIED', message: error.message }
  }
}

function writeHtmlReport(results, counts, reportPath, onlyId) {
  const generatedAt = new Date().toLocaleString()
  const statusLabels = {
    MATCH: 'Exact match',
    'REVIEW-ACCENTS': 'Accent-only difference',
    MISMATCH: 'Name difference',
    UNVERIFIED: 'Could not verify'
  }
  function comparedAuthors(result, side) {
    const ownNames = result[side] || []
    const otherNames = result[side === 'bib' ? 'source' : 'bib'] || []
    if (!ownNames.length) return '<span class="muted">Not available</span>'
    const escapeName = (name) => escapeHtml(name)
    const displayed = ownNames.map((name, index) => {
      const other = otherNames[index]
      if (other == null || name.normalize('NFC') === other.normalize('NFC')) return escapeName(name)

      const left = Array.from(name.normalize('NFC'))
      const right = Array.from(other.normalize('NFC'))
      if (left.length === right.length) {
        return left.map((character, characterIndex) => character === right[characterIndex]
          ? escapeName(character)
          : `<mark>${escapeName(character)}</mark>`).join('')
      }

      let prefix = 0
      while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) prefix += 1
      let suffix = 0
      while (suffix < left.length - prefix && suffix < right.length - prefix && left[left.length - 1 - suffix] === right[right.length - 1 - suffix]) suffix += 1
      const end = left.length - suffix
      const changed = left.slice(prefix, end).map(escapeName).join('') || '∅'
      return `${left.slice(0, prefix).map(escapeName).join('')}<mark>${changed}</mark>${left.slice(end).map(escapeName).join('')}`
    })
    const extra = ownNames.slice(otherNames.length).map((name) => `<mark>${escapeName(name)}</mark>`)
    return `<ol>${[...displayed.slice(0, otherNames.length), ...extra].map((name) => `<li>${name}</li>`).join('')}</ol>`
  }
  const rows = results.map((result) => {
    const source = result.url
      ? `<a href="${escapeHtml(result.url)}" target="_blank" rel="noreferrer">Open linked source ↗</a>`
      : 'No source link'
    const statusLabel = statusLabels[result.status] || result.status
    return `<tr data-status="${escapeHtml(result.status)}" data-search="${escapeHtml(`${result.id} ${result.title}`.toLowerCase())}">
      <td><span class="badge ${escapeHtml(result.status.toLowerCase())}">${escapeHtml(statusLabel)}</span><div class="key">${escapeHtml(result.id)}</div></td>
      <td><strong>${escapeHtml(result.title)}</strong><div class="source-link">${source}</div>${result.message ? `<div class="error">${escapeHtml(result.message)}</div>` : ''}</td>
      <td>${comparedAuthors(result, 'bib')}</td><td>${comparedAuthors(result, 'source')}</td>
    </tr>`
  }).join('\n')
  const summaryCards = [
    ['MATCH', 'Exact matches'],
    ['REVIEW-ACCENTS', 'Accent-only differences'],
    ['MISMATCH', 'Name differences'],
    ['UNVERIFIED', 'Could not verify']
  ].map(([status, label]) => `<div class="summary-card"><span class="summary-count">${counts[status] || 0}</span><span>${label}</span></div>`).join('')

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Publication source check</title>
<style>
  :root{color-scheme:light;--ink:#1d2939;--muted:#667085;--line:#e4e7ec;--paper:#f8fafc;--blue:#175cd3}
  *{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  main{max-width:1440px;margin:0 auto;padding:36px 28px 64px}h1{margin:0;font-size:30px;letter-spacing:-.03em}.intro{margin:6px 0 22px;color:var(--muted)}
  .summary{display:grid;grid-template-columns:repeat(4,minmax(130px,1fr));gap:12px;margin:20px 0 24px}.summary-card{display:flex;align-items:center;gap:12px;padding:16px;background:#fff;border:1px solid var(--line);border-radius:12px}.summary-count{font-size:26px;font-weight:700}.controls{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}.controls input,.controls select{min-height:42px;padding:8px 12px;border:1px solid #d0d5dd;border-radius:8px;background:#fff;color:var(--ink);font:inherit}.controls input{flex:1;min-width:240px}
  .table-wrap{overflow:auto;background:#fff;border:1px solid var(--line);border-radius:12px}table{width:100%;border-collapse:collapse;min-width:900px}th,td{padding:14px 16px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}th{position:sticky;top:0;background:#f9fafb;color:#475467;font-size:12px;text-transform:uppercase;letter-spacing:.06em}tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:#fafcff}td ol{padding-left:20px;margin:0}td li+li{margin-top:3px}.badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}.badge.match{color:#067647;background:#ecfdf3}.badge.review-accents{color:#b54708;background:#fffaeb}.badge.mismatch{color:#b42318;background:#fef3f2}.badge.unverified{color:#475467;background:#f2f4f7}mark{background:#ffec99;color:#713f12;padding:0 .06em;border-radius:3px}.key{margin-top:6px;color:var(--muted);font:12px ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}.source-link{margin-top:6px;font-size:13px}.source-link a{color:var(--blue);text-decoration:none}.source-link a:hover{text-decoration:underline}.error{margin-top:6px;color:#b42318;font-size:13px}.muted{color:#98a2b3}.footer{margin-top:14px;color:var(--muted);font-size:12px}.empty{padding:28px;text-align:center;color:var(--muted)}
  @media(max-width:700px){main{padding:24px 14px}.summary{grid-template-columns:repeat(2,1fr)}h1{font-size:25px}}
</style>
</head>
<body><main>
  <h1>Publication source check</h1>
  <p class="intro">${onlyId ? 'Single-record check' : `${results.length} catalog records checked`} · Generated ${escapeHtml(generatedAt)}</p>
  <section class="summary" aria-label="Results summary">${summaryCards}</section>
  <div class="controls"><input id="search" type="search" placeholder="Search title or citation key" aria-label="Search publications"><select id="status" aria-label="Filter by result"><option value="">All results</option><option value="MATCH">Exact match</option><option value="REVIEW-ACCENTS">Accent-only difference</option><option value="MISMATCH">Name difference</option><option value="UNVERIFIED">Could not verify</option></select></div>
  <div class="table-wrap"><table><thead><tr><th>Result</th><th>Publication and source</th><th>BibTeX authors</th><th>Source authors</th></tr></thead><tbody id="results">${rows || '<tr><td colspan="4" class="empty">No records to show.</td></tr>'}</tbody></table></div>
  <p class="footer"><mark>Highlighted characters</mark> differ between BibTeX and source names.</p>
  <p class="footer">Accent-only differences are reported for review. A source may omit diacritics even when the BibTeX spelling is correct. This report does not independently verify accent spellings against a second source.</p>
</main>
<script>
  const search = document.getElementById('search'); const status = document.getElementById('status');
  function filterRows(){const query=search.value.toLocaleLowerCase();for(const row of document.querySelectorAll('#results tr[data-status]')){row.hidden=!(row.dataset.search.includes(query)&&(!status.value||row.dataset.status===status.value));}}
  search.addEventListener('input',filterRows);status.addEventListener('change',filterRows);
</script></body></html>`

  fs.mkdirSync(path.dirname(reportPath), { recursive: true })
  fs.writeFileSync(reportPath, html)
}

async function main() {
  const args = process.argv.slice(2)
  let onlyId = null
  let reportPath = path.resolve(__dirname, '..', 'reports', 'publication-source-check.html')
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === '--id' && args[index + 1]) onlyId = args[++index]
    else if (args[index] === '--report' && args[index + 1]) reportPath = path.resolve(args[++index])
    else throw new Error(`Unknown option: ${args[index]}`)
  }
  const entries = onlyId ? catalog.filter((entry) => entry.id === onlyId) : catalog
  if (onlyId && entries.length === 0) throw new Error(`No publication found with citation key: ${onlyId}`)

  const workers = 3
  let nextIndex = 0
  const results = new Array(entries.length)
  async function worker() {
    while (nextIndex < entries.length) {
      const index = nextIndex++
      results[index] = await verifyEntry(entries[index])
    }
  }
  await Promise.all(Array.from({ length: workers }, worker))

  const counts = results.reduce((total, result) => {
    total[result.status] = (total[result.status] || 0) + 1
    return total
  }, {})
  writeHtmlReport(results, counts, reportPath, onlyId)
  console.log(`Checked ${entries.length} publication${entries.length === 1 ? '' : 's'}: ${counts.MATCH || 0} exact matches, ${counts['REVIEW-ACCENTS'] || 0} accent-only differences, ${counts.MISMATCH || 0} mismatches, ${counts.UNVERIFIED || 0} could not be verified.`)
  console.log(`Human-friendly report: ${reportPath}`)

  if ((counts.MISMATCH || 0) > 0 || (counts.UNVERIFIED || 0) > 0) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
