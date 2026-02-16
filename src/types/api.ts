/**
 * TypeScript types for Sinau 2.0 API
 * Generated from OpenAPI specification v1.5.0
 */

// User & Authentication Types
export type UserRole = 'learner' | 'instructor' | 'admin'
export type UserStatus = 'active' | 'inactive' | 'suspended'

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  status: UserStatus
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  full_name: string
  role?: 'learner' | 'instructor'
}

export interface AuthResponse {
  success: boolean
  data: {
    user: User
    token: string
  }
}

// Course Types
export type CourseStatus = 'draft' | 'published' | 'archived'
export type CourseLevel = 'beginner' | 'intermediate' | 'advanced'

export interface Course {
  id: string
  title: string
  description?: string
  category?: string
  level?: CourseLevel
  language?: string
  thumbnail_url?: string
  status: CourseStatus
  price?: number
  currency?: string
  duration?: number
  instructor_id: string
  instructor?: User
  created_at: string
  updated_at: string
  published_at?: string
}

export interface CreateCourseRequest {
  title: string
  description?: string
  category?: string
  level?: CourseLevel
  language?: string
}

// Module & Lesson Types
export type LessonType = 'video' | 'text' | 'file' | 'external_link' | 'quiz' | 'assignment'

export interface Module {
  id: string
  course_id: string
  title: string
  order: number
  created_at: string
  lessons?: Lesson[]
}

export interface Lesson {
  id: string
  module_id: string
  title: string
  type: LessonType
  content?: string
  duration?: number
  order: number
  created_at: string
}

// Enrollment Types
export type EnrollmentStatus = 'active' | 'completed' | 'expired'

export interface Enrollment {
  id: string
  user_id: string
  course_id: string
  enrolled_at: string
  completed_at?: string
  status: EnrollmentStatus
  course?: Course
}

// Progress Types
export interface LessonProgress {
  id: string
  user_id: string
  lesson_id: string
  completed_at?: string
  time_spent?: number
}

export interface CourseProgress {
  enrollment_id: string
  course_id: string
  total_lessons: number
  completed_lessons: number
  progress_percentage: number
  last_accessed_lesson?: string
}

// Quiz Types
export type QuestionType = 'multiple_choice' | 'multiple_select' | 'true_false' | 'short_answer'

export interface Quiz {
  id: string
  lesson_id: string
  title: string
  passing_score: number
  time_limit?: number
  max_attempts?: number
}

export interface Question {
  id: string
  quiz_id: string
  question_text: string
  type: QuestionType
  points: number
  order: number
  options?: QuestionOption[]
}

export interface QuestionOption {
  id: string
  question_id: string
  option_text: string
  is_correct: boolean
  order: number
}

export interface QuizAttempt {
  id: string
  user_id: string
  quiz_id: string
  score: number
  started_at: string
  completed_at?: string
}

// Assignment Types
export interface Assignment {
  id: string
  course_id: string
  title: string
  description: string
  due_date?: string
  max_points: number
}

export interface AssignmentSubmission {
  id: string
  assignment_id: string
  user_id: string
  submitted_at: string
  grade?: number
  feedback?: string
}

// Certificate Types
export interface Certificate {
  id: string
  user_id: string
  course_id: string
  certificate_id: string
  issued_at: string
  expires_at?: string
  course?: Course
}

// Discussion Types
export interface DiscussionThread {
  id: string
  course_id: string
  user_id: string
  title: string
  created_at: string
  user?: User
}

export interface DiscussionComment {
  id: string
  thread_id: string
  user_id: string
  content: string
  parent_id?: string
  created_at: string
  user?: User
}

// Notification Types
export type NotificationType = 
  | 'enrollment'
  | 'new_lesson'
  | 'assignment_due'
  | 'assignment_graded'
  | 'certificate_issued'
  | 'discussion_reply'
  | 'announcement'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  created_at: string
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, string[]>
  }
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    total: number
    limit: number
    offset: number
    hasNext: boolean
  }
}

// Analytics Types
export interface DashboardStats {
  courses_in_progress: number
  completed_courses: number
  total_learning_time: number
  certificates_earned: number
}

export interface CourseAnalytics {
  total_enrollments: number
  active_learners: number
  completion_rate: number
  average_progress: number
}
