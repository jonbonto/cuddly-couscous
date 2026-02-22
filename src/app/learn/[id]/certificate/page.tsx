'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { certificatesApi } from '@/lib/api/certificates'
import { learnApi } from '@/lib/api/learn'
import type { Certificate, CertificateVerification, CourseOverview } from '@/types/api'

export default function CertificatePage() {
  const params = useParams()
  const courseId = params.id as string

  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState<CourseOverview | null>(null)
  const [certificate, setCertificate] = useState<Certificate | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [verification, setVerification] = useState<CertificateVerification | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    const loadOverview = async () => {
      setLoading(true)
      setErrorMessage(null)
      try {
        const data = await learnApi.getCourseOverview(courseId)
        setOverview(data)
      } catch (error) {
        console.error('Failed to load certificate overview:', error)
        setErrorMessage('Unable to load certificate status')
      } finally {
        setLoading(false)
      }
    }

    if (courseId) {
      void loadOverview()
    }
  }, [courseId])

  const isEligible = (overview?.progress.progress_percentage ?? 0) >= 100

  const handleGenerateCertificate = async () => {
    if (!overview?.enrollment_id) {
      setErrorMessage('Enrollment id is required to generate certificate')
      return
    }

    setIsGenerating(true)
    setErrorMessage(null)
    try {
      const generated = await certificatesApi.generateCertificate(overview.enrollment_id)
      setCertificate(generated)
    } catch (error) {
      console.error('Failed to generate certificate:', error)
      setErrorMessage('Certificate generation failed')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = verificationCode.trim()
    if (!code) return
    try {
      const result = await certificatesApi.verifyCertificate(code)
      setVerification(result)
    } catch (error) {
      console.error('Failed to verify certificate:', error)
      setErrorMessage('Certificate verification failed')
    }
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-[360px] animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  return (
    <div className="container space-y-6 py-8">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h1 className="text-2xl font-bold">Course certificate</h1>
          {errorMessage ? <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p> : null}

          <p className="text-sm text-muted-foreground">
            Progress: {overview?.progress.progress_percentage ?? 0}%
          </p>
          <p className={isEligible ? 'text-green-600 dark:text-green-300' : 'text-amber-600 dark:text-amber-400'}>
            {isEligible
              ? 'You are eligible to generate your certificate.'
              : 'Complete all required lessons and quizzes to unlock certificate.'}
          </p>

          <Button onClick={handleGenerateCertificate} disabled={!isEligible || isGenerating}>
            {isGenerating ? 'Generating...' : 'Generate certificate'}
          </Button>

          {certificate ? (
            <div className="rounded-lg border bg-muted/20 p-4">
              <p className="text-sm">Certificate ID: {certificate.certificate_id}</p>
              <p className="text-sm text-muted-foreground">
                Issued: {new Date(certificate.issued_at).toLocaleString()}
              </p>
              {certificate.verification_code ? (
                <p className="text-sm">Verification code: {certificate.verification_code}</p>
              ) : null}
              {certificate.download_url ? (
                <a
                  className="mt-3 inline-block text-sm font-medium text-primary underline"
                  href={certificate.download_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Download certificate
                </a>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-semibold">Verify certificate</h2>
          <form className="space-y-3" onSubmit={(event) => void handleVerify(event)}>
            <input
              value={verificationCode}
              onChange={(event) => setVerificationCode(event.target.value)}
              placeholder="Enter verification code"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
            <Button type="submit" variant="outline">
              Verify code
            </Button>
          </form>

          {verification ? (
            <p className={verification.valid ? 'text-green-600' : 'text-red-600'}>
              {verification.valid ? 'Certificate is valid' : 'Certificate is invalid'}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
