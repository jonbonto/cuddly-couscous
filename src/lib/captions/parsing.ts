import { extractTranscriptFromWebVtt } from '@/lib/copilot/captions'

export const MAX_CAPTION_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024

export function isSupportedCaptionFilename(fileName: string): boolean {
  const normalized = fileName.toLowerCase()
  return normalized.endsWith('.vtt') || normalized.endsWith('.srt')
}

export function isValidCaptionPayload(fileName: string, content: string): boolean {
  const normalized = fileName.toLowerCase()

  if (normalized.endsWith('.vtt')) {
    return /WEBVTT/i.test(content)
  }

  if (normalized.endsWith('.srt')) {
    return /\d{2}:\d{2}:\d{2},\d{3}\s+-->\s+\d{2}:\d{2}:\d{2},\d{3}/.test(content)
  }

  return false
}

export function normalizeToWebVtt(fileName: string, content: string): string {
  if (fileName.toLowerCase().endsWith('.vtt')) {
    return content.trim()
  }

  return convertSrtToWebVtt(content)
}

export function extractTranscriptFromCaption(fileName: string, content: string): string {
  if (fileName.toLowerCase().endsWith('.vtt')) {
    return extractTranscriptFromWebVtt(content)
  }

  const withoutIndexes = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => !/^\d+$/.test(line))
    .filter((line) => !/^\d{2}:\d{2}:\d{2},\d{3}\s+-->\s+\d{2}:\d{2}:\d{2},\d{3}$/.test(line))

  return withoutIndexes.join(' ').trim()
}

function convertSrtToWebVtt(content: string): string {
  const convertedTimestamps = content.replace(
    /(\d{2}:\d{2}:\d{2}),(\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2}),(\d{3})/g,
    '$1.$2 --> $3.$4'
  )

  return `WEBVTT\n\n${convertedTimestamps.trim()}`
}
