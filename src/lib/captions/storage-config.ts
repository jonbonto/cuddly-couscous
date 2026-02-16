const DEFAULT_SIGNED_URL_TTL_SECONDS = 24 * 60 * 60

/**
 * Captions are stored in S3 using a deterministic key pattern.
 * @remarks
 * Bucket naming convention: `{env}-lesson-captions`.
 * Object path pattern: `lessons/{lessonId}/captions.vtt`.
 * URLs should be signed and private by default.
 */
export interface CaptionStorageConfig {
  bucketName: string
  signedUrlTtlSeconds: number
  retainIndefinitely: boolean
}

/** Resolves storage configuration from environment with safe defaults. */
export function getCaptionStorageConfig(): CaptionStorageConfig {
  return {
    bucketName: process.env.CAPTION_STORAGE_BUCKET?.trim() || 'dev-lesson-captions',
    signedUrlTtlSeconds: Number(process.env.CAPTION_SIGNED_URL_TTL_SECONDS || DEFAULT_SIGNED_URL_TTL_SECONDS),
    retainIndefinitely: true,
  }
}

/** Builds canonical S3 object key for lesson captions. */
export function buildCaptionObjectKey(lessonId: string): string {
  return `lessons/${lessonId}/captions.vtt`
}
