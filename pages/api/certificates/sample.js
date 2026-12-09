import { isAuthorizedAdmin } from '../../../certificate/auth'
import {
  loadEdition,
  loadCommitteeMembers,
  loadChairs,
  certificateFilename,
} from '../../../certificate/data'
import { renderCertificatePdf } from '../../../certificate/render'
import { getSignatureMode } from '../../../certificate/signatureMode'
import { loadStoredSignatures, parseSignatureImage } from '../../../certificate/signatureStorage'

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

    const chairs = loadChairs()
    let signatureImages
    if (getSignatureMode() === 'upload') {
      signatureImages = req.body?.signatureImages
      if (!Array.isArray(signatureImages) || signatureImages.length !== chairs.length) {
        return res.status(400).json({ error: `Expected ${chairs.length} signature upload slots. Please wait for selected images to finish loading and try again.` })
      }
      for (let index = 0; index < signatureImages.length; index += 1) {
        const image = signatureImages[index]
        if (image == null) continue
        const parsed = parseSignatureImage(image)
        if (parsed.error) {
          return res.status(400).json({ error: `Signature for ${chairs[index].firstName} ${chairs[index].lastName}: ${parsed.error}` })
        }
      }
    } else {
      signatureImages = await loadStoredSignatures(chairs)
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
