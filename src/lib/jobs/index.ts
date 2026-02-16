import { CAPTION_GENERATOR_JOB_TYPE, registerCaptionGeneratorJob } from './caption-generator'

export const JOB_TYPES = {
  captionGenerator: CAPTION_GENERATOR_JOB_TYPE,
} as const

/** Registers all local job handlers. */
export function registerJobs() {
  return {
    captionGenerator: registerCaptionGeneratorJob(),
  }
}
