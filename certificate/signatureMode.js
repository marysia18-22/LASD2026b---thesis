const SUPPORTED_SIGNATURE_MODES = ['upload', 'netlify']

export function getSignatureMode() {
  const mode = (process.env.CERTIFICATE_SIGNATURE_MODE || 'upload').trim().toLowerCase()

  if (!SUPPORTED_SIGNATURE_MODES.includes(mode)) {
    throw new Error('CERTIFICATE_SIGNATURE_MODE must be "upload" or "netlify"')
  }

  return mode
}
