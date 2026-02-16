import { promisify } from 'node:util'
import { execFile } from 'node:child_process'

const execFileAsync = promisify(execFile)

/** Returns GitHub token from environment or GitHub CLI auth session. */
export async function getGitHubToken(): Promise<string | null> {
  const envToken = process.env.GITHUB_TOKEN?.trim()
  if (envToken) {
    return envToken
  }

  try {
    const { stdout } = await execFileAsync('gh', ['auth', 'token'])
    const cliToken = stdout.trim()
    return cliToken || null
  } catch {
    return null
  }
}

/** Checks whether GitHub authentication is configured for server-side API usage. */
export async function isGitHubConfigured(): Promise<boolean> {
  return Boolean(await getGitHubToken())
}
