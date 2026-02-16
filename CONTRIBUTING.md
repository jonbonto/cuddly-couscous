# Contributing

## Caption Generation & Copilot SDK Integration

Caption architecture:

1. Lesson video URL provided
2. Copilot SDK generates WebVTT
3. WebVTT stored at `lessons/{lessonId}/captions.vtt`
4. Status and URLs exposed through `/api/lessons/{lessonId}/captions-*` endpoints

### Local Testing

- Prefer unit tests with mocked Copilot SDK responses.
- Keep live SDK usage optional in local development.
- Run targeted checks:
  - `npm run test -- caption-generator.test.ts`
  - `npm run test -- captions-status.test.ts`
  - `npm run test -- captions-upload.test.ts`
  - `npm run test -- captions-regenerate.test.ts`

### Common Failures

- **Copilot SDK not configured**: verify `GITHUB_TOKEN` or `gh auth` login.
- **Generation stuck pending**: inspect queue/retry handling for regenerate endpoint.
- **S3 upload issues**: confirm `CAPTION_STORAGE_BUCKET` and URL generation config.

### S3 Storage Strategy

- Bucket naming convention: `{env}-lesson-captions`
- Object key pattern: `lessons/{lessonId}/captions.vtt`
- URL strategy: signed/private URLs, 24-hour validity
- Retention: indefinite (for now)

### Backend Migration Note

Schema migration for caption fields is backend-owned and must run in the backend API repository.
