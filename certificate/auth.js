const DEV_ADMIN_SECRET = '2026_pdf'

export function getAdminSecret() {
  if (process.env.CERTIFICATE_ADMIN_SECRET) {
    return process.env.CERTIFICATE_ADMIN_SECRET
  }

  return process.env.NODE_ENV === 'development' ? DEV_ADMIN_SECRET : null
}

export function isAuthorizedAdmin(req) {
  const secret = getAdminSecret()
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    return header.slice(7) === secret
  }
  const bodySecret = req.body?.secret
  if (bodySecret && bodySecret === secret) {
    return true
  }
  return false
}

export function isUsingDevAdminSecret() {
  return process.env.NODE_ENV === 'development' && !process.env.CERTIFICATE_ADMIN_SECRET
}
