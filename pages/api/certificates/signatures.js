import { isAuthorizedAdmin } from '../../../certificate/auth'
import { loadChairs } from '../../../certificate/data'
import { getSignatureMode } from '../../../certificate/signatureMode'
import {
  deleteStoredSignature,
  listStoredSignatures,
  parseSignatureImage,
  saveStoredSignature,
} from '../../../certificate/signatureStorage'

export const config = {
  api: { bodyParser: { sizeLimit: '2mb' } },
}

export default async function handler(req, res) {
  if (!['GET', 'PUT', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PUT, DELETE')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!isAuthorizedAdmin(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  res.setHeader('Cache-Control', 'private, no-store')

  try {
    if (getSignatureMode() !== 'netlify') {
      return res.status(409).json({ error: 'Set CERTIFICATE_SIGNATURE_MODE=netlify to manage stored signatures.' })
    }

    const chairs = loadChairs()
    if (req.method === 'GET') {
      const statuses = await listStoredSignatures(chairs)
      return res.status(200).json({
        signatures: chairs.map((chair, index) => ({
          firstName: chair.firstName,
          lastName: chair.lastName,
          hasSignature: statuses[index].hasSignature,
        })),
      })
    }

    const index = Number(req.body?.index)
    if (!Number.isInteger(index) || index < 0 || index >= chairs.length) {
      return res.status(400).json({ error: 'Invalid track chair.' })
    }

    if (req.method === 'DELETE') {
      await deleteStoredSignature(chairs[index])
      res.setHeader('Cache-Control', 'private, no-store')
      return res.status(200).json({ deleted: true })
    }

    const parsed = parseSignatureImage(req.body?.image)
    if (parsed.error) {
      return res.status(400).json({ error: parsed.error })
    }

    await saveStoredSignature(chairs[index], parsed.dataUrl, parsed.contentType)
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(200).json({ saved: true })
  } catch (err) {
    console.error('Signature storage error:', err)
    return res.status(500).json({ error: 'Failed to access stored track chair signatures.' })
  }
}
