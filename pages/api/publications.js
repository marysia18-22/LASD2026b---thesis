import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const catalogPath = path.join(process.cwd(), 'data', 'lasd-publications.bib')
    const bibtex = fs.readFileSync(catalogPath, 'utf8')
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=300')
    return res.status(200).send(bibtex)
  } catch (error) {
    console.error('Could not load publications catalog:', error)
    return res.status(500).json({ error: 'Could not load publications catalog' })
  }
}
