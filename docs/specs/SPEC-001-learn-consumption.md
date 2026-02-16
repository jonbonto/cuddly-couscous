# SPEC-001: Learn Consumption

**Status**: Review
**Date**: 2026-02-16

## Resumption Section
- **Scope**: Full learning consumption experience for enrolled learners
- **Current Phase**: Phase 5: Finalization
- **Next Action**: Ready for planning
- **Blockers**: None (all addressed)

## Job Story
When I enroll in a course, I want to consume lessons, track my progress, take quizzes, submit assignments, and discuss with peers, so I can complete the course and earn my certificate.

## Current State
- `/learn/[id]` page exists with static placeholder content
- API clients exist: auth, courses, enrollments
- Types defined but incomplete for learning entities
- Missing API clients: modules, lessons, quizzes, assignments, discussions, certificates
- Backend API fully supports learning consumption (per openapi.json v1.5.0)
- No E2E test infrastructure (Playwright not configured)

## Goals
1. Enable learners to consume course content (video, text, files)
2. Track and persist learning progress across sessions
3. Allow quiz taking with instant grading
4. Support assignment submission
5. Enable course discussions
6. Generate certificates upon completion

## Non-Goals
- Instructor content authoring (separate spec)
- Admin course management
- Payment/enrollment flow (already exists)
- Offline support
- Mobile app (responsive web only)

## User Stories

### Must Have
- [ ] **S1**: As a learner, I want to view my course overview with modules and progress, so that I know what to learn next
  - AC1.1: Course overview displays all modules with completion status
  - AC1.2: Progress percentage shown; empty courses display "Not started" instead of 0%
  - AC1.3: Next lesson is highlighted and directly accessible
  - AC1.4: Module list keyboard navigable with visible focus indicators

- [ ] **S2**: As a learner, I want to consume lesson content, so that I can learn the material
  - AC2.1: Text lessons render markdown content with syntax highlighting
  - AC2.2: Video lessons play in embedded player with keyboard controls
  - AC2.3: File lessons provide download link
  - AC2.4: Lesson navigation (prev/next) works correctly
  - AC2.5: Video player includes closed caption support (track element)

- [ ] **S3**: As a learner, I want my progress saved automatically, so that I can resume where I left off
  - AC3.1: Video position persists (POST /lessons/{id}/progress with 5s debounce)
  - AC3.2: Lesson completion updates instantly (POST /lessons/{id}/complete)
  - AC3.3: Progress syncs across tabs via BroadcastChannel API; last-write-wins

- [ ] **S4**: As a learner, I want to take quizzes, so that I can test my understanding
  - AC4.1: Quiz displays questions (based on quiz settings)
  - AC4.2: Timer shown if quiz has time_limit; auto-submits on expiration
  - AC4.3: Submit answers and see instant score
  - AC4.4: Passing/failing status shown with passing_score threshold
  - AC4.5: User can retake quiz up to max_attempts times
  - AC4.6: Timer can be paused via accommodation mode (WCAG 2.2.1)

### Should Have
- [ ] **S5**: As a learner, I want to submit assignments, so that I can demonstrate mastery
  - AC5.1: Assignment details page shows description, deadline, max_score
  - AC5.2: Text or file submission supported (max 10MB)
  - AC5.3: Submission status and grade visible after grading
  - AC5.4: Deadline enforcement with clear messaging

- [ ] **S6**: As a learner, I want to participate in discussions, so that I can learn from peers
  - AC6.1: View discussion threads for course (paginated, 20/page)
  - AC6.2: Create new discussion thread
  - AC6.3: Comment on existing threads
  - AC6.4: Thread owner can close discussion

- [ ] **S7**: As a learner, I want to earn a certificate, so that I can prove completion
  - AC7.1: Certificate available when progress=100% AND all quizzes passed (≥passing_score)
  - AC7.2: Certificate displays course name, learner name, date
  - AC7.3: Verification code allows public verification

### Could Have
- [ ] **S8**: As a learner, I want keyboard navigation in course player, so that I can navigate efficiently
  - AC8.1: Arrow keys navigate prev/next lesson
  - AC8.2: Space toggles video play/pause, M mutes, F fullscreen
  - AC8.3: Escape returns to course overview

## Acceptance Criteria Summary

| ID | Criterion | Story |
|----|-----------|-------|
| AC1.1-1.4 | Course overview with modules, progress, focus | S1 |
| AC2.1-2.5 | Lesson content (text, video, file, captions) | S2 |
| AC3.1-3.3 | Progress persistence and cross-tab sync | S3 |
| AC4.1-4.6 | Quiz taking with timer and accommodations | S4 |
| AC5.1-5.4 | Assignment submission with deadline | S5 |
| AC6.1-6.4 | Discussion CRUD operations | S6 |
| AC7.1-7.3 | Certificate generation and verification | S7 |
| AC8.1-8.3 | Keyboard shortcuts | S8 |

## Design Decisions

| ID | Decision | Rationale |
|----|----------|-----------|
| DD1 | Use `/courses/{id}/overview` as primary data source | Returns modules, progress, next_lesson in single call |
| DD2 | Store video position via debounced progress API | Avoid excessive API calls, 5-second debounce |
| DD3 | Use native video with track element for captions | WCAG 1.2.2 compliance; Video.js fallback if needed |
| DD4 | Quiz answers submitted as batch | Matches API schema (SubmitQuizAttemptRequest) |
| DD5 | Discussions paginated (20 per page) | Matches API defaults, prevents overloading |
| DD6 | Cross-tab sync via BroadcastChannel API | Native browser API, no polling, immediate updates |

## Specialist Sign-Off

| Specialist | Status | Notes |
|------------|--------|-------|
| Test | approve | Added edge cases (AC1.2, AC3.3, AC4.5, AC7.1) |
| E2E | concern | Need Playwright setup in Plan |
| Accessibility | approve | Added AC2.5, AC4.6, AC1.4 for WCAG compliance |
| Technical Writing | approve | README update needed; add learner guide |
| Code Documentation | approve | TSDoc on all new API functions |

### Key Specialist Recommendations
- **Test**: Add boundary tests for progress sync, quiz timer expiration, empty course edge cases
- **E2E**: Configure Playwright as prerequisite; 7 journey tests (overview, lesson, progress, quiz, assignment, discussion, certificate)
- **Accessibility**: Video captions via track element; timer accommodations for extended time users
- **Technical Writing**: Update README "Next Steps"; create `docs/GUIDE-learner.md`
- **Code Documentation**: TSDoc on all exported API functions; inline PERF comments for debounce logic

## Handoff for Planning
- **Affected Domains**: [x] Test [x] E2E [x] Accessibility [ ] Performance [x] Code Quality [x] Technical Writing [x] Code Documentation
- **Migration Strategy**: N/A (new feature)
- **Prerequisites**: Playwright E2E infrastructure must be added
- **Files Likely Touched**:
  - `src/lib/api/learn.ts` (new - modules, lessons, progress APIs)
  - `src/lib/api/quizzes.ts` (new)
  - `src/lib/api/assignments.ts` (new)
  - `src/lib/api/discussions.ts` (new)
  - `src/lib/api/certificates.ts` (new)
  - `src/types/api.ts` (extend with CourseOverview, ModuleSummary, etc.)
  - `src/app/learn/[id]/page.tsx` (rewrite from placeholder)
  - `src/app/learn/[id]/lesson/[lessonId]/page.tsx` (new)
  - `src/app/learn/[id]/quiz/[quizId]/page.tsx` (new)
  - `src/app/learn/[id]/assignment/[assignmentId]/page.tsx` (new)
  - `src/app/learn/[id]/discussions/page.tsx` (new)
  - `src/app/learn/[id]/certificate/page.tsx` (new)
  - `src/components/learn/` (new - CourseSidebar, LessonViewer, VideoPlayer, QuizForm, etc.)
  - `README.md` (update features, remove from "Next Steps")
  - `docs/GUIDE-learner.md` (new)
- **Risks**: Video player complexity may exceed native player capabilities; consider Video.js fallback
