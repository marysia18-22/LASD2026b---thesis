import Head from 'next/head'
import { useState } from 'react'
import JSZip from 'jszip'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'

export default function BulkCertificatesPage({ edition, memberCount, enabled, chairs, signatureMode, usingDevAdminSecret }) {
  const [secret, setSecret] = useState('')
  const [signatureImages, setSignatureImages] = useState(() => Array(chairs.length).fill(null))
  const [storedSignatures, setStoredSignatures] = useState(null)
  const [loadingSignatureStatus, setLoadingSignatureStatus] = useState(false)
  const [readingSignatures, setReadingSignatures] = useState(0)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState(null)

  const title = `${edition?.series || 'LASD'} ${edition?.year || ''}`.trim();
  const signatureStatusLoaded = Array.isArray(storedSignatures) && storedSignatures.length === chairs.length
  const generationDisabled = loading || readingSignatures > 0 || !secret ||
    (signatureMode === 'netlify' && !signatureStatusLoaded)

  async function loadStoredSignatureStatus() {
    setError(null)
    setLoadingSignatureStatus(true)
    try {
      const res = await fetch('/api/certificates/signatures', {
        headers: { Authorization: `Bearer ${secret}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
      if (!Array.isArray(data.signatures) || data.signatures.length !== chairs.length) {
        throw new Error('The saved-signature status response was invalid. Please try again.')
      }
      setStoredSignatures(data.signatures)
    } catch (err) {
      setStoredSignatures(null)
      setError(err.message)
    } finally {
      setLoadingSignatureStatus(false)
    }
  }

  async function deleteStoredSignature(index) {
    setError(null)
    setLoadingSignatureStatus(true)
    try {
      const res = await fetch('/api/certificates/signatures', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${secret}`,
        },
        body: JSON.stringify({ index }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
      setStoredSignatures((current) => Array.isArray(current)
        ? current.map((signature, i) => i === index ? { ...signature, hasSignature: false } : signature)
        : current
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingSignatureStatus(false)
    }
  }

  async function handleSignatureChange(index, file) {
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 1.3 * 1024 * 1024) {
      setSignatureImages((current) => {
        const next = [...current]
        next[index] = undefined
        return next
      })
      setError('Choose a PNG or JPEG image no larger than 1.3 MB.')
      return
    }
    try {
      setReadingSignatures((count) => count + 1)
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      setError(null)
      if (signatureMode === 'netlify') {
        const res = await fetch('/api/certificates/signatures', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${secret}`,
          },
          body: JSON.stringify({ index, image: dataUrl }),
        })
        const result = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(result.error || `Request failed (${res.status})`)
        setStoredSignatures((current) => Array.isArray(current)
          ? current.map((signature, i) => i === index ? { ...signature, hasSignature: true } : signature)
          : current
        )
      } else {
        setSignatureImages((current) => {
          const next = [...current]
          next[index] = dataUrl
          return next
        })
      }
    } catch (err) {
      setError(err.message || 'Could not read or save that signature image. Please try again.')
    } finally {
      setReadingSignatures((count) => Math.max(0, count - 1))
    }
  }

  async function handleDownload(event, sample = false, orientation = 'portrait') {
    event.preventDefault()
    setError(null)
    setLoading(true)
    setProgress(sample ? 'Generating sample…' : 'Preparing certificates…')

    try {
      const signaturePayload = signatureMode === 'upload' ? { signatureImages } : {}
      let blob
      if (sample) {
        const res = await fetch('/api/certificates/sample', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${secret}`,
          },
          body: JSON.stringify({ secret, orientation, ...signaturePayload }),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || `Request failed (${res.status})`)
        }
        blob = await res.blob()
      } else {
        const batchSize = 5
        const combinedZip = new JSZip()
        let completed = 0

        for (let offset = 0; offset < memberCount; offset += batchSize) {
          setProgress(`Generating certificates… ${completed} of ${memberCount}`)
          const res = await fetch('/api/certificates/bulk', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${secret}`,
            },
            body: JSON.stringify({ secret, orientation, offset, limit: batchSize, ...signaturePayload }),
          })

          if (!res.ok) {
            const data = await res.json().catch(() => ({}))
            throw new Error(data.error || `Request failed (${res.status})`)
          }

          const batchZip = await JSZip.loadAsync(await res.blob())
          const files = Object.entries(batchZip.files).filter(([, file]) => !file.dir)
          const contents = await Promise.all(files.map(async ([filename, file]) => [
            filename,
            await file.async('uint8array'),
          ]))
          contents.forEach(([filename, content]) => combinedZip.file(filename, content))
          completed += Math.min(batchSize, memberCount - offset)
        }

        setProgress('Preparing the final ZIP…')
        blob = await combinedZip.generateAsync({ type: 'blob' })
      }

      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = sample
        ? `LASD-${edition.year}-PC-sample-${orientation}.pdf`
        : `LASD-${edition.year}-PC-certificates-${orientation}.zip`
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setProgress('')
    }
  }

  if (!enabled) {
    return (
      <Container className="py-5">
        <Head><title>Certificates · {title}</title></Head>
        <Alert variant="warning">Certificate generation is disabled in edition.json.</Alert>
      </Container>
    )
  }

  return (
    <Container className="py-5" style={{ maxWidth: 560 }}>
      <Head>
        <title>Certificates · {title}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <h1 className="h3 mb-3">Certificate downloads</h1>
      <p className="text-muted">
        Organizers only. Download portrait or landscape samples, or generate certificates for all {memberCount} program committee members in either layout.
      </p>

      {usingDevAdminSecret && (
        <Alert variant="warning" className="small">
          Development mode: default admin secret is active. Set <code>CERTIFICATE_ADMIN_SECRET</code> on Netlify before going live.
        </Alert>
      )}

      <Form onSubmit={(event) => handleDownload(event)}>
        <Form.Group className="mb-3">
          <Form.Label>Organizer secret</Form.Label>
          <Form.Control
            type="password"
            value={secret}
            onChange={(e) => {
              setSecret(e.target.value)
              if (signatureMode === 'netlify') setStoredSignatures(null)
            }}
            placeholder="CERTIFICATE_ADMIN_SECRET"
            required
            autoComplete="off"
          />
          <Form.Text className="text-muted">
            Same value as the <code>CERTIFICATE_ADMIN_SECRET</code> environment variable.
          </Form.Text>
        </Form.Group>

        <fieldset className="mb-3">
          <legend className="h6">Track chair signatures</legend>
          {signatureMode === 'upload' ? (
            <p className="text-muted small">Upload a PNG or JPEG image (up to 1.3 MB) for any chair. Leave a field blank if no signature is available. Files are used for this generation only.</p>
          ) : (
            <>
              <p className="text-muted small">Saved signatures persist in Netlify Blobs and are reused for future generations. First load the saved-signature status, then select a PNG or JPEG to save or replace a chair’s signature. Leave a chair blank if no signature is available.</p>
              <Button
                type="button"
                variant="outline-secondary"
                size="sm"
                className="mb-2"
                disabled={!secret || loadingSignatureStatus}
                onClick={loadStoredSignatureStatus}
              >
                {loadingSignatureStatus ? 'Loading signatures…' : 'Load saved signature status'}
              </Button>
            </>
          )}
          {chairs.map((chair, index) => (
            <Form.Group className="mb-2" key={`${chair.firstName}-${chair.lastName}`}>
              <Form.Label>
                {chair.firstName} {chair.lastName}
                {signatureMode === 'netlify' && signatureStatusLoaded && (
                  <span className="text-muted small ml-2">
                    {storedSignatures[index]?.hasSignature ? 'Signature saved' : 'No signature saved'}
                  </span>
                )}
              </Form.Label>
              <Form.Control
                type="file"
                accept="image/png,image/jpeg"
                disabled={signatureMode === 'netlify' && (!secret || !signatureStatusLoaded || loadingSignatureStatus || readingSignatures > 0)}
                onChange={(event) => handleSignatureChange(index, event.target.files?.[0])}
              />
              {signatureMode === 'netlify' && storedSignatures?.[index]?.hasSignature && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="px-0"
                  disabled={loadingSignatureStatus || readingSignatures > 0}
                  onClick={() => deleteStoredSignature(index)}
                >
                  Delete saved signature
                </Button>
              )}
            </Form.Group>
          ))}
        </fieldset>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="d-flex flex-wrap" style={{ gap: 8 }}>
          <Button type="submit" variant="primary" disabled={generationDisabled}>
            {loading ? 'Generating…' : 'Download portrait ZIP'}
          </Button>
          <Button
            type="button"
            variant="outline-primary"
            disabled={generationDisabled}
            onClick={(event) => handleDownload(event, false, 'landscape')}
          >
            {loading ? 'Generating…' : 'Download landscape ZIP'}
          </Button>
          <Button
            type="button"
            variant="outline-primary"
            disabled={generationDisabled}
            onClick={(event) => handleDownload(event, true)}
          >
            {loading ? 'Generating…' : 'Portrait sample PDF'}
          </Button>
          <Button
            type="button"
            variant="outline-secondary"
            disabled={generationDisabled}
            onClick={(event) => handleDownload(event, true, 'landscape')}
          >
            {loading ? 'Generating…' : 'Landscape sample PDF'}
          </Button>
        </div>
        {loading && <Form.Text className="d-block text-muted mt-2">{progress}</Form.Text>}
        {readingSignatures > 0 && (
          <Form.Text className="d-block text-muted mt-2">
            {signatureMode === 'netlify' ? 'Saving signature…' : 'Reading signature image…'}
          </Form.Text>
        )}
        <Form.Text className="d-block text-muted mt-2">
          The sample is generated for the first person in the committee CSV.
        </Form.Text>
      </Form>

      <p className="text-muted small mt-4 mb-0">
        Not linked from the public site. Share this URL only with track chairs.
      </p>
    </Container>
  )
}

export async function getStaticProps() {
  // Keep the secret-reading auth module server-only; the client receives only this boolean.
  const [data, { getSignatureMode }, { isUsingDevAdminSecret }] = await Promise.all([
    import('../../certificate/data'),
    import('../../certificate/signatureMode'),
    import('../../certificate/auth'),
  ])
  const { loadEdition, loadCommitteeMembers, loadChairs } = data
  const edition = loadEdition()
  const members = edition.certificate?.enabled ? loadCommitteeMembers() : []

  return {
    props: {
      edition: {
        branding: edition.branding,
        year: edition.year,
      },
      memberCount: members.length,
      enabled: Boolean(edition.certificate?.enabled),
      chairs: loadChairs(),
      signatureMode: getSignatureMode(),
      usingDevAdminSecret: isUsingDevAdminSecret(),
    },
  }
}
