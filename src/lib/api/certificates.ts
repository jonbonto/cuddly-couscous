import { apiRequest } from '@/lib/api-client'
import type { Certificate, CertificateVerification } from '@/types/api'

export const certificatesApi = {
  /** Generates a completion certificate for an enrollment. */
  generateCertificate: async (enrollmentId: string): Promise<Certificate> => {
    const response = await apiRequest<Certificate>(
      'post',
      `/enrollments/${enrollmentId}/certificate/generate`
    )
    return response.data!
  },

  /** Fetches certificate details by certificate identifier. */
  getCertificate: async (certificateId: string): Promise<Certificate> => {
    const response = await apiRequest<Certificate>('get', `/certificates/${certificateId}`)
    return response.data!
  },

  /** Verifies a certificate using its verification code. */
  verifyCertificate: async (verificationCode: string): Promise<CertificateVerification> => {
    const response = await apiRequest<CertificateVerification>(
      'get',
      `/certificates/verify/${verificationCode}`
    )
    return response.data!
  },
}
