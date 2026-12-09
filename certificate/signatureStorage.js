import { getStore } from '@netlify/blobs'

export const MAX_SIGNATURE_BYTES = Math.floor(1.3 * 1024 * 1024)

const STORE_NAME = 'certificate-track-chair-signatures'
const DATA_URL_PATTERN = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]*={0,2})$/

export function parseSignatureImage(dataUrl) {
  if (typeof dataUrl !== 'string') {
    return { error: 'Choose a PNG or JPEG signature image.' }
  }

  const match = dataUrl.match(DATA_URL_PATTERN)
  if (!match) {
    return { error: 'The signature must be a valid PNG or JPEG image.' }
  }

  const [, subtype, base64] = match
  const bytes = Buffer.from(base64, 'base64')
  if (!bytes.length || bytes.toString('base64') !== base64) {
    return { error: 'The signature image data is invalid.' }
  }
  if (bytes.length > MAX_SIGNATURE_BYTES) {
    return { error: 'Signature images must be no larger than 1.3 MB.' }
  }

  const isPng = subtype === 'png' && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  const isJpeg = subtype === 'jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
  if (!isPng && !isJpeg) {
    return { error: 'The file contents do not match the PNG or JPEG type.' }
  }

  return { dataUrl, bytes, contentType: `image/${subtype}` }
}

function signatureKey(chair) {
  const identity = chair.email || `${chair.firstName}-${chair.lastName}`
  const slug = identity
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  return `track-chairs/${slug}`
}

function signatureStore() {
  return getStore(STORE_NAME)
}

export async function listStoredSignatures(chairs) {
  const store = signatureStore()
  return Promise.all(chairs.map(async (chair) => ({
    hasSignature: Boolean(await store.get(signatureKey(chair))),
  })))
}

export async function loadStoredSignatures(chairs) {
  const store = signatureStore()
  return Promise.all(chairs.map((chair) => store.get(signatureKey(chair))))
}

export async function saveStoredSignature(chair, dataUrl, contentType) {
  await signatureStore().set(signatureKey(chair), dataUrl, {
    metadata: { contentType },
  })
}

export async function deleteStoredSignature(chair) {
  await signatureStore().delete(signatureKey(chair))
}
