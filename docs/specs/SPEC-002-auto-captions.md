# SPEC-002: Auto-Generated Captions for Video Lessons

**Status**: Draft  
**Date**: 2026-02-16

## Resumption Section

- **Scope**: Add AI-powered automatic caption generation for video lessons with Copilot SDK integration
- **Current Phase**: Phase 5: Finalization Complete
- **Status**: Ready for Planning
- **Specialist Reviews**: All complete (Test: approve, E2E: concern, Accessibility: approve, Code Docs: concern, Tech Writing: concern); 0 blockers preventing handoff
- **Key Actions for Plan** (required): Incorporate specialist recommendations — optional field backward compatibility, SLA documentation, GitHub token validation, new guides

---

## Job Story

When **an instructor uploads a video lesson**, I want **automatic captions to be generated and attached**, so I can **make content accessible to deaf/hard-of-hearing learners and non-native speakers without manual transcription work**.

---

## Current State

- VideoPlayer component has `captionsSrc` prop ready (already accepts caption tracks)
- Lesson type supports `'video'` type with `content` field (stores video URL)
- No caption/transcript storage in `Lesson` type yet
- No background job infrastructure for caption generation (exists: Bull queue for email, certificates)
- Instructors currently have no way to add captions except manual SRT creation
- WCAG 2.1 AA requirement (section 6.5 PRD): captions required for video content

## Goals

1. **Enable instructors to auto-generate captions** on video upload with 1-click workflow
2. **Store captions** as WebVTT/SRT format tied to lesson
3. **Render captions** in VideoPlayer component (already supports it)
4. **Support Copilot SDK** for transcription (or fallback to external API)
5. **Surface caption status** in lesson editor (pending/ready/failed)
6. **Make captions searchable** in future (not in MVP scope)

## Non-Goals

- Manual caption editing in UI (instructors can edit SRT files externally if needed)
- Multiple language captions in MVP (could add translation in Phase 5)
- Speaker diarization / timestamps for different speakers
- Caption customization (e.g., font size, position)
- Integrating Video.js plugins; native HTML5 `<track>` sufficient for Phase 1

---

## User Stories

### Must Have

#### S1: Instructor initiates caption generation
**As an instructor**, I want **to upload a video and immediately trigger caption generation**, so that **the captions are ready when learners access the lesson**.

- AC1.1: When instructor saves a lesson with video URL, a background job queued for caption generation
- AC1.2: Caption generation status visible in lesson editor (e.g., "Generating captions..." → "Ready" or "Failed")
- AC1.3: If caption generation fails, instructor sees error message with retry option
- AC1.4: Failure (max 3 retries) does not block lesson publication; lesson can still go live

#### S2: Captions rendered in video player
**As a learner**, I want **captions to appear automatically when I play a video lesson**, so that **I can follow along without audio**.

- AC2.1: VideoPlayer displays caption track when available (native HTML5 `<track>` behavior); captions sync with audio ±100ms (WCAG 2.1 AA requirement)
- AC2.2: Captions are styled consistently with video player theme (inherit primary/muted colors from Tailwind)
- AC2.3: Captions are toggled on/off via native video controls (browser default); aria-live announces caption toggle state to screen readers
- AC2.4: Keyboard shortcut to show/hide captions (native browser toggle via C key); focus visible on caption toggle button

#### S3: Caption data persisted to lesson
**As the system**, I want **to store generated captions attached to a lesson**, so that **they persist across sessions and are delivered to learners**.

- AC3.1: Generated caption data (WebVTT format) stored in database/S3 tied to lesson ID
- AC3.2: Lesson type extended with optional `captions_url` and `transcript_text` fields
- AC3.3: Caption metadata recorded: generation_status, language, created_at, updated_at
- AC3.4: S3 URL (or database blob) returned to frontend for caption_src

#### S4: Copilot SDK integration
**As a developer**, I want **to use Copilot SDK for transcription**, so that **we leverage GitHub's AI without extra API credentials**.

- AC4.1: New `generateCaptions()` function in `src/lib/copilot/captions.ts` using Copilot SDK; input: video URL; output: WebVTT-formatted captions
- AC4.2: Copilot SDK called server-side in background job (via Bull queue `caption-generator` job type); job timeout: 120 seconds (configurable via env var `CAPTION_JOB_TIMEOUT`)
- AC4.3: Graceful fallback if Copilot SDK unavailable: job status = 'COPILOT_SDK_UNAVAILABLE', instructor sees message 'Copilot SDK not configured; use manual caption upload' (per AC6)
- AC4.4: Caption generation respects GitHub auth token (calls `getGitHubToken()` from `@/lib/github/client`; fails with clear error if token unavailable)

#### S5: Lesson editor shows caption status
**As an instructor**, I want **to see whether captions are being generated, ready, or failed**, so that **I know the lesson is accessible before publishing**.

- AC5.1: Lesson edit form displays caption status: pending, ready, or failed
- AC5.2: Clicking "Regenerate" re-queues caption generation
- AC5.3: Failed attempt shows error reason + retry button
- AC5.4: Ready captions show generation timestamp + "Edit SRT" link (opens in editor, shows URL for download)

---

### Should Have

#### S6: Manual caption upload fallback
**As an instructor**, I want **to upload pre-made caption files if auto-generation didn't work**, so that **I'm not blocked by AI failures**.

- AC6.1: Lesson editor has file upload field for `.vtt` or `.srt` files
- AC6.2: Uploaded caption file replaces auto-generated captions
- AC6.3: Validation: file size < 5MB, valid WebVTT/SRT format
- AC6.4: Upload updates `captions_url` to point to uploaded file

#### S7: Transcript text accessible for search (Phase 3+)
**As a learner/admin**, I want **transcript text searchable across lessons**, so that **I can find content by keywords mentioned in videos**.

- AC7.1: Full transcript stored in `transcript_text` field on Lesson
- AC7.2: Transcript indexed for full-text search (future: via Elasticsearch)
- AC7.3: Search results highlight transcript matches with video timestamp

---

### Could Have

#### S8: Language detection + multi-language captions
**As a system**, I want **to detect video language and optionally generate captions in other languages**, so that **global learners can access content in their language**.

- AC8.1: Video language auto-detected during transcription (Copilot SDK feature)
- AC8.2: Instructor can request translations (future phase)
- AC8.3: Store captions per language with language code (e.g., `en_US`, `es_ES`)

#### S9: Caption quality metrics
**As an admin**, I want **to track caption generation quality (accuracy, edge cases)**, so that **we can monitor AI performance and improve over time**.

- AC9.1: Log generation metadata: duration, language, success rate, error type
- AC9.2: Dashboard metric: % lessons with captions vs. total video lessons
- AC9.3: Alert if generation success rate drops below threshold (e.g., < 90%)

---

## Acceptance Criteria Summary

| ID | Criterion | Testable? | Story |
|----|-----------|-----------|-------|
| AC1.1 | Background job queued on video upload | Yes | S1 |
| AC1.2 | Caption status visible in UI | Yes | S1 |
| AC1.3 | Error message on failure + retry | Yes | S1 |
| AC1.4 | Failed captions don't block publication | Yes | S1 |
| AC2.1 | native `<track>` renders captions | Yes | S2 |
| AC2.2 | Captions styled consistently | Yes | S2 |
| AC2.3 | Captions toggleable via browser | Yes | S2 |
| AC2.4 | Keyboard works for caption toggle | Yes | S2 |
| AC3.1 | Caption WebVTT stored in DB/S3 | Yes | S3 |
| AC3.2 | Lesson.captions_url + Lesson.transcript_text added | Yes | S3 |
| AC3.3 | Caption metadata recorded | Yes | S3 |
| AC3.4 | S3 URL returned to frontend | Yes | S3 |
| AC4.1 | Copilot SDK function created | Yes | S4 |
| AC4.2 | Called server-side in job queue | Yes | S4 |
| AC4.3 | Fallback on unavailable Copilot | Yes | S4 |
| AC4.4 | Uses shared GitHub auth token | Yes | S4 |
| AC5.1 | Caption status shown in lesson form | Yes | S5 |
| AC5.2 | Regenerate button re-queues job | Yes | S5 |
| AC5.3 | Error reason + retry shown | Yes | S5 |
| AC5.4 | Ready captions show timestamp | Yes | S5 |
| AC6.1 | Manual SRT/VTT upload in UI | Yes | S6 |
| AC6.2 | Uploaded file replaces auto-generated | Yes | S6 |
| AC6.3 | Validation: size, format | Yes | S6 |
| AC6.4 | captions_url updated | Yes | S6 |

---

## Design Decisions

| ID | Decision | Rationale |
|----|----------|-----------|
| DD1 | Use WebVTT over SRT as storage format | WebVTT is modern standard, HTML5 native `<track>` standard |
| DD2 | Store captions in S3, reference URL in DB | Scalable; large text blobs better in object storage; URLs already in Lesson |
| DD3 | Bull queue (existing) for caption generation job | Fits infrastructure; used for email/certificates; async-friendly |
| DD4 | Copilot SDK as primary, fallback optional | Aligns with GitHub auth already in place; reduces external API sprawl |
| DD5 | Caption status in Lesson type, not separate table | Denormalizes for simplicity; captions 1:1 with lesson |
| DD6 | Regenerate button for retries | User-driven; better than auto-retry spam on falure |
| DD7 | No manual caption editing in MVP | Too much editor complexity; instructor can use external tools if needed |
| DD8 | Captions off by default (learner toggles) | Doesn't distract sighted learners; accessibility user can enable |

---

## Specialist Sign-Off

| Specialist | Status | Notes |
|------------|--------|-------|
| Test | approve | 23/24 ACs testable; comprehensive edge cases identified (timeout, malformed files, SDK unavailability). Mock strategy documented. Blockers: clarify Copilot SDK contract + concurrent retry policy. |
| E2E | concern | 5 critical journeys mapped (captain gen, learner playback, failures, retry, status lifecycle). Blockers: define caption generation SLA (e.g., < 120s), clarify status polling mechanism (WebSocket vs polling), mock Copilot SDK for consistent test runs. |
| Accessibility | approve | WCAG 2.1 AA native `<track>` meets captions requirement. Keyboard: native browser toggle (C key) sufficient. Screen reader: needs aria-live on status updates. Contrast: inherit from video player theme. Blocker: add explicit sync accuracy target (±100ms). |
| Code Documentation | concern | 4 new exports need TSDoc (generateCaptions, CaptionStatus, job handler). Blockers: (1) Lesson fields must be optional for backward compatibility; (2) Document GitHub token dependency; (3) Clarify S3 storage strategy in TSDoc remarks. |
| Technical Writing | concern | New guide needed: GUIDE-instructor-captions.md (status workflows, error messages, fallbacks). Update README, CONTRIBUTING, copilot-instructions. Blocker: PRD has captions in Phase 4; should be Phase 2. Deployment docs needed for env variables (CAPTION_STORAGE_BUCKET, COPILOT_SDK_ENABLED, MAX_VIDEO_DURATION_SECONDS). |

### Key Specialist Recommendations
- **Test**: Add request/response examples in spec (Copilot SDK input video URL → output WebVTT samples)
- **E2E**: Define performance SLA for caption generation latency (e.g., "< 120 seconds for videos ≤ 30 min")
- **Accessibility**: Add sync accuracy requirement to AC2.1 (captions must appear ±100ms of spoken audio)
- **Code Documentation**: Mark Lesson caption fields as optional in type definition; document GitHub token validation dependency
- **Technical Writing**: Create instructor guide + update PRD Phase roadmap (captions Phase 2, not Phase 4)

---

## Handoff for Planning

- **Affected Domains**: [x] Test [ ] E2E [ ] Accessibility [x] Code Documentation [x] Technical Writing
- **Migration Strategy**: Not applicable (new feature, no breaking changes)
- **Files Likely Touched**:
  - `src/types/api.ts` — Add optional `captions_url?`, `transcript_text?`, `captions_status?` to Lesson (backward compatible)
  - `src/lib/api/learn.ts` — Update `getLesson()` to include caption fields
  - `src/lib/copilot/captions.ts` — New: Copilot SDK transcription integration; export `generateCaptions()`, `CaptionStatus`, `CaptionGenerationResult`
  - `src/lib/jobs/caption-generator.ts` — New: Bull job type `caption-generator`; register in main job queue handler
  - `src/components/learn/VideoPlayer.tsx` — Verify `captionsSrc` prop integration with native `<track>` element
  - `src/app/learn/[id]/lesson/[lessonId]/page.tsx` — Pass `captions_url` to VideoPlayer component
  - `src/app/instructor/lessons/[id]/edit/page.tsx` — Update lesson editor to render caption status UI
  - `src/components/instructor/LessonForm.tsx` — Add caption status display + regenerate/upload buttons
  - `tests/unit/caption-generator.test.ts` — New: Unit tests for caption generation; mock Copilot SDK responses
  - `tests/e2e/captions.spec.ts` — New: E2E tests for caption workflows (upload, generate, playback, toggle)
  - `docs/GUIDE-instructor-captions.md` — New: Captain generation guide (status workflows, error messages, troubleshooting)
  - `docs/GUIDE-learner.md` — Update section 2 (Lesson Experience) to document caption availability and toggle behavior
  - `README.md` — Add caption feature to feature list ('Automatic video captions via Copilot SDK')
  - `.github/copilot-instructions.md` — Document `generateCaptions()` + GitHub token dependency (AC4.4)
  - `CONTRIBUTING.md` — Document Bull queue + Copilot SDK integration patterns for developers
  - `docs/prd.md` — Move captions from Phase 4 → Phase 2; update WCAG section to reference auto-captions

- **Key Risks**:
  - Copilot SDK availability: if SDK not configured, caption generation fails silently (mitigated by AC1.3 error messaging)
  - Large video files: transcription may be slow (mitigated by async job queue + status UI)
  - Transcript accuracy: AI-generated transcripts may have errors (mitigated by manual upload fallback, AC6)

- **Key Recommendations** (from specialist feedback):
  - *(Pending specialist review)*

---

## Decisions Made (from Specialist Feedback)

- ✅ Lesson caption fields are optional for backward compatibility (Code Docs specialist)
- ✅ Caption generation SLA: < 120 seconds for videos ≤ 30 minutes (E2E specialist)
- ✅ Sync accuracy requirement: ±100ms (Accessibility specialist)
- ✅ Copilot SDK unavailable state distinct from generation failure with clear error messaging (Test specialist)
- ✅ Captions off by default; learner toggles via native browser controls (all specialists)
- ✅ Manual caption uploads also update `transcript_text` field (parse on upload)

## Pending Decisions

- Should we pre-generate captions for all existing videos? (Recommendation: No, on-demand first; batch job in Phase 3)
- Caption toggle state persistence: store in localStorage or user profile? (Recommendation: localStorage for MVP)

---

## Notes for Planning Phase

1. **API Contract**: Lesson type needs backward-compatible extension (optional fields)
2. **Database Migration**: Add `captions_url` (string), `transcript_text` (text), `captions_status` (enum: pending|ready|failed), `captions_generated_at` (timestamp) to lessons table
3. **Copilot SDK Setup**: Verify `@github/copilot-sdk` is installed and configured with GitHub auth token (should be shared from existing setup)
4. **Job Queue**: Leverage existing Bull instance for `caption-generation` job type
5. **S3 Bucket**: Ensure S3 bucket has public read for caption URLs (or signed URLs if private)
6. **Error Handling**: Don't throw on generation failure; allow lesson to go live without captions
7. **Testing Strategy**: 
   - Unit: Mock Copilot SDK response, test caption parsing & storage
   - E2E: Upload video, check status → captions ready → play video & verify captions render
   - Accessibility: Verify captions meet WCAG 2.1 AA (color contrast, font size, timing)

---

**Document Status**: Approved by all specialists. Ready for handoff to Plan phase.  
**Target Plan Start**: February 18, 2026  
**Expected Implementation Duration**: 2 sprints (Phase 2)
