# Instructor Guide: Auto-Generated Captions

## Overview

Sinau supports automatic caption generation for video lessons using Copilot SDK. Captions target WCAG 2.1 AA playback accessibility and include a manual upload fallback.

## Workflow

1. Open lesson editor at `/instructor/lessons/{lessonId}/edit`.
2. Add or confirm a valid video lesson source.
3. Trigger caption generation from the caption section.
4. Monitor status updates:
   - `pending` → captions being generated
   - `ready` → captions available for playback/download
   - `failed` → generation failed with retry option

## Status States

- **Generating**: shows loading state and aria-live announcement.
- **Ready**: shows generation timestamp and download link.
- **Failed**: shows reason and retry button.

Target generation SLA: typically under 120 seconds for 30-minute videos.

## Manual Upload Fallback

If generation is unavailable, upload `.vtt` or `.srt` directly:

- Maximum file size: 5MB
- Accepted formats: WebVTT (`.vtt`) and SubRip (`.srt`)
- Uploaded file becomes the active caption track

## Troubleshooting

- **Copilot SDK unavailable**: confirm `GITHUB_TOKEN` or `gh auth token` is available.
- **Upload rejected**: verify extension and content format header.
- **Status stuck pending**: retry generation and verify backend queue processing.

## FAQ

### Why did generation fail?

Common causes are unavailable AI auth, no audio track, timeout, or malformed transcription output.

### Can I edit captions in-app?

Not in MVP. Export, edit externally, and upload updated `.vtt`/`.srt`.

### How long does it take?

Usually under 120 seconds for a 30-minute video, depending on queue load.

### My lesson has no captions. What should I do?

Use **Regenerate** first, then use manual upload fallback if needed.

### Are captions synced accurately?

The experience targets ±100ms timing accuracy.
