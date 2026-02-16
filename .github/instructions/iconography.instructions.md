---
applyTo: "**/*.{ts,tsx}"
description: Consistent iconography for core concepts across the LMS application (lucide-react)
---

# Iconography Standards

Guidelines for consistent icon usage across the **LMS application** using **lucide-react**.

---

# Core Concept Icons

**Use these canonical icons for each concept throughout the application:**

| Concept | Icon (lucide-react) | Usage Context |
|----------|--------------------|---------------|
| **Courses** | `GraduationCap` | Course navigation, course pages, learning overview |
| **Modules / Lessons** | `BookOpen` | Lesson lists, module views, content navigation |
| **Assignments** | `FileCheck` | Homework, tasks, submission items |
| **Quizzes** | `ClipboardList` | Exams, assessments, quiz attempts |
| **Goals** | `Check` | Learning goals, milestones, achievements |
| **Progress** | `TrendingUp` | Learning progress, analytics, reports |
| **Discussion / Chat** | `MessageSquare` | Student discussions, comments, messaging |
| **Workspaces / Projects** | `FolderGit2` | Project-based learning, coding workspace |
| **Certificates** | `Award` | Completion certificates, recognitions |

---

# Icon Import Pattern

```typescript
import {
  GraduationCap, // Courses
  BookOpen,      // Modules / Lessons
  FileCheck,     // Assignments
  ClipboardList, // Quizzes
  Check,         // Goals
  TrendingUp,    // Progress
  MessageSquare, // Discussion / Chat
  FolderGit2,    // Workspaces / Projects
  Award,         // Certificates
} from "lucide-react";
```

---

# Subtheme Icons

These secondary icons complement core concepts but don't represent primary types:

| Context | Icon (lucide-react) | Usage |
|----------|--------------------|--------|
| **Difficulty** | `Flame` | Course/quiz difficulty badges |
| **Tips / Hints** | `Lightbulb` | Study tips, helper hints |
| **Status: Success** | `CheckCircle2` | Completed state, passed quizzes |
| **Status: Failed** | `XCircle` | Failed quiz, rejected submission |
| **Status: Pending** | `Clock` | Awaiting grading, review pending |
| **Notifications** | `Bell` | Alerts, reminders |
| **Brand: App Logo** | `Rocket` | LMS branding, landing page logo |
| **History / Activity** | `History` | Learning history, past attempts |

---

# Anti-Patterns

| ❌ Avoid | ✅ Use Instead | Reason |
|----------|---------------|--------|
| `Flame` for Courses | `GraduationCap` | Flame is for difficulty only |
| `Rocket` for Goals | `Check` | Rocket is app branding |
| `CheckCircle2` for Goals | `Check` | CheckCircle2 is for success state |
| `ClipboardList` for Assignments | `FileCheck` | ClipboardList is reserved for quizzes |
| Multiple icons for same concept | Single canonical icon | Consistency improves recognition |

---

# Usage Examples

## Correct Usage

```tsx
// ✅ Course navigation tab
<Tab>
  <GraduationCap size={16} /> Courses
</Tab>

// ✅ Assignment card
<Label>
  <FileCheck size={14} /> Assignment
</Label>

// ✅ Quiz header
<Heading as="h3">
  <ClipboardList size={20} /> Quiz
</Heading>

// ✅ Success status
<Badge variant="success">
  <CheckCircle2 size={12} /> Completed
</Badge>
```

---

## Incorrect Usage

```tsx
// ❌ Wrong icon for Course
<Tab>
  <Flame size={16} /> Courses {/* Should be GraduationCap */}
</Tab>

// ❌ Wrong icon for Assignment
<Label>
  <ClipboardList size={14} /> Assignment {/* Should be FileCheck */}
</Label>

// ❌ Wrong icon for Goal
<Label>
  <CheckCircle2 size={12} /> Goal {/* Should be Check */}
</Label>
```

---

# Size Guidelines

Use consistent sizes for icon contexts:

| Context | Size |
|-----------|------|
| **Section headers** | `20px` |
| **Tab navigation** | `16px` |
| **Labels / badges** | `12px` |
| **Buttons** | `14-16px` |
| **Cards** | `14px` |

---

# Special Cases

## Difficulty Badges

Difficulty always uses `Flame` regardless of content type:

```tsx
<DifficultyBadge difficulty="advanced" showIcon /> {/* Uses Flame */}
```

## App Branding

LMS logo uses `Rocket`:

```tsx
<Link href="/" className={styles.logoLink}>
  <Rocket size={28} />
  <Heading>LMS</Heading>
</Link>
```

## Success vs Goals

- **Goals (entity type)** → Use `Check`
- **Success state (status)** → Use `CheckCircle2`

```tsx
// ✅ Goal indicator
<Label><Check size={12} /> Goal</Label>

// ✅ Completion status
<Badge variant="success">
  <CheckCircle2 size={12} /> Completed
</Badge>
```

---

# Validation Checklist

Before committing icon changes:

- [ ] Core concept uses canonical icon from table above  
- [ ] No duplicate icon meanings  
- [ ] Size matches context guideline  
- [ ] Icon import is from `lucide-react`  
- [ ] Consistent with existing usage in the same feature  

## References 
- [Lucide Icons](https://lucide.dev/) - Icon library documentation 
- [shadcn-react.instructions.md](./shadcn-react.instructions.md) - Shadcn React usage
---