import { isAuthorizedAdmin } from '../../../certificate/auth'
import {
  loadEdition,
  loadCommitteeMembers,
  loadChairs,
  certificateFilename,
} from '../../../certificate/data'
import { renderCertificatePdf } from '../../../certificate/render'

export const config = {
  api: { bodyParser: { sizeLimit: '6mb' } },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!isAuthorizedAdmin(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const edition = loadEdition()
    if (!edition.certificate?.enabled) {
      return res.status(503).json({ error: 'Certificate generation is disabled' })
    }

    const signatureImages = req.body?.signatureImages
    const chairs = loadChairs()
    if (!Array.isArray(signatureImages) || signatureImages.length !== chairs.length) {
      return res.status(400).json({ error: `Expected ${chairs.length} signature upload slots. Please wait for selected images to finish loading and try again.` })
    }
    for (let index = 0; index < signatureImages.length; index += 1) {
      const image = signatureImages[index]
      if (image == null) continue
      const match = typeof image === 'string' && image.match(/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]*={0,2})$/)
      if (!match) {
        return res.status(400).json({ error: `Signature for ${chairs[index].firstName} ${chairs[index].lastName} is not a valid PNG or JPEG image.` })
      }
      const base64 = match[2]
      const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
      if (Math.floor(base64.length * 3 / 4) - padding > 1.3 * 1024 * 1024) {
        return res.status(400).json({ error: `Signature for ${chairs[index].firstName} ${chairs[index].lastName} exceeds the 1.3 MB limit.` })
      }
    }

    const [member] = loadCommitteeMembers()
    if (!member) {
      return res.status(404).json({ error: 'No committee members found' })
    }

    const orientation = req.body?.orientation === 'landscape' ? 'landscape' : 'portrait'
    const pdf = await renderCertificatePdf(member, edition, orientation, signatureImages)
    res.setHeader('Content-Type', 'application/pdf')
    const filename = certificateFilename(member, edition).replace('.pdf', `-${orientation}.pdf`)
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(200).send(pdf)
  } catch (err) {
    console.error('Sample certificate error:', err)
    return res.status(500).json({ error: 'Failed to generate sample certificate' })
  }
}
