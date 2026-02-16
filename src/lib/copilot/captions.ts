import { CopilotClient } from '@github/copilot-sdk'
import { getGitHubToken } from '@/lib/github/client'
import type { CaptionError, CaptionGenerationResult, GenerateCaptionsOptions } from './types'

const DEFAULT_CAPTION_TIMEOUT_MS = 120_000
const DEFAULT_MODEL = process.env.GITHUB_MODELS_MODEL ?? 'gpt-4o-mini'

/**
 * Generates WebVTT captions from a lesson video URL using Copilot SDK.
 * @remarks Captions are stored at `lessons/{lessonId}/captions.vtt`, served as private signed URLs valid for 24h, and retained indefinitely.
 */
export async function generateCaptions(
  videoUrl: string,
  lessonId: string,
  options: GenerateCaptionsOptions = {}
): Promise<CaptionGenerationResult> {
  const token = await getGitHubToken()
  if (!token) {
    return {
      status: 'failed',
      error: {
        code: 'SDK_NOT_CONFIGURED',
        message: 'Copilot SDK is not configured. Set GITHUB_TOKEN or authenticate with gh auth.',
        retryable: true,
      },
    }
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_CAPTION_TIMEOUT_MS
  const model = options.model ?? DEFAULT_MODEL
  const client = new CopilotClient({ githubToken: token, useLoggedInUser: false })

  let session: Awaited<ReturnType<CopilotClient['createSession']>> | undefined

  try {
    session = await client.createSession({
      model,
      systemMessage: {
        mode: 'append',
        content:
          'Return only valid WebVTT captions. Include WEBVTT header and timestamp ranges. If audio is absent, explicitly state NO_AUDIO.',
      },
    })

    const prompt = [
      `Generate captions for lesson ${lessonId}.`,
      `Video URL: ${videoUrl}`,
      'Output must be valid WebVTT. Do not include explanations.',
    ].join('\n')

    const response = await session.sendAndWait({ prompt }, timeoutMs)
    const content = response?.data.content?.trim() ?? ''

    if (!content) {
      return failed('MALFORMED_RESPONSE', 'Copilot SDK returned an empty response.', false)
    }

    if (/NO_AUDIO/i.test(content)) {
      return failed('NO_AUDIO', 'No audio track detected for caption generation.', false)
    }

    const webVtt = extractWebVttFromResponse(content)
    if (!webVtt) {
      return failed('MALFORMED_RESPONSE', 'Could not extract valid WebVTT from Copilot response.', false)
    }

    return {
      status: 'ready',
      webVtt,
      transcriptText: extractTranscriptFromWebVtt(webVtt),
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown caption generation failure.'

    if (/timeout/i.test(errorMessage)) {
      return failed('TIMEOUT', 'Caption generation exceeded 120 seconds.', true)
    }

    return failed('UNKNOWN', errorMessage, true)
  } finally {
    try {
      await session?.destroy()
    } catch {}

    try {
      await client.stop()
    } catch {}
  }
}

/** Extracts a WebVTT block from Copilot output that may contain markdown wrappers. */
export function extractWebVttFromResponse(content: string): string | null {
  const fencedMatch = content.match(/```(?:vtt|webvtt)?\s*([\s\S]*?)```/i)
  const candidate = fencedMatch ? fencedMatch[1].trim() : content.trim()

  const webVttStart = candidate.search(/WEBVTT/i)
  if (webVttStart === -1) {
    return null
  }

  const normalized = candidate.slice(webVttStart).trim()
  if (!/^WEBVTT/i.test(normalized)) {
    return null
  }

  return normalized
}

/** Converts WebVTT payload into plain transcript text for search/indexing. */
export function extractTranscriptFromWebVtt(webVtt: string): string {
  const lines = webVtt
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => !/^WEBVTT$/i.test(line))
    .filter((line) => !/^\d+$/.test(line))
    .filter((line) => !/^\d{2}:\d{2}:\d{2}\.\d{3}\s+-->\s+\d{2}:\d{2}:\d{2}\.\d{3}$/.test(line))

  return lines.join(' ').trim()
}

function failed(code: CaptionError['code'], message: string, retryable: boolean): CaptionGenerationResult {
  return {
    status: 'failed',
    error: {
      code,
      message,
      retryable,
    },
  }
}
