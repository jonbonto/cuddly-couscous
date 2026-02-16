# Sinau 2.0 - Modern Learning Management System

A scalable, modern learning management system built with Next.js 14, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Automatic Video Captions**: Copilot SDK powered captions with WCAG 2.1 AA target and manual upload fallback (see `docs/GUIDE-instructor-captions.md`)
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Course Management**: Create, publish, and manage courses with rich content
- **Learning Experience**: End-to-end learning flow with lessons, quizzes, assignments, discussions, and certificates
- **Instructor Dashboard**: Analytics and course management tools for instructors
- **Admin Panel**: Platform-wide management and analytics
- **Responsive Design**: Mobile-first, accessible UI

## 📋 Prerequisites

- Node.js 20.x or higher
- npm 10.x or higher
- Backend API running (see `openapi.json` for API specification)

## 🛠️ Installation

1. **Clone and navigate to the project:**
   ```bash
   cd learn-aw
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and set your API base URL:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/v1
   ```

4. **Install additional peer dependency (if needed):**
   ```bash
   npm install tailwindcss-animate
   ```

## 🏃‍♂️ Running the Application

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js 14 App Router pages
│   ├── auth/              # Authentication pages (login, register)
│   ├── courses/           # Course browsing and detail pages
│   ├── dashboard/         # User dashboard
│   ├── learn/             # Course learning interface
│   ├── instructor/        # Instructor dashboard
│   ├── admin/             # Admin panel
│   ├── layout.tsx         # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css        # Global styles
├── components/
│   ├── ui/               # Reusable UI components
│   ├── courses/          # Course-specific components
│   └── layout/           # Layout components (nav, footer)
├── lib/
│   ├── api/              # API client functions
│   ├── api-client.ts     # Axios instance and interceptors
│   └── utils.ts          # Utility functions
├── store/
│   └── auth.ts           # Zustand auth store
└── types/
    └── api.ts            # TypeScript type definitions
```

## 🎯 Key Features Implemented

### Authentication
- User registration (Learner/Instructor roles)
- Login with JWT token management
- Protected routes with role-based access
- Persistent auth state

### Course Discovery
- Browse all published courses
- Search and filter courses by level and category
- Course detail page with enrollment
- Responsive course cards

### Learning Experience
- Course overview with module/lesson navigation
- Lesson viewer with video keyboard controls and captions
- On-demand caption generation for lessons that provide caption tracks
- Debounced progress sync with cross-tab updates
- Quiz attempts with timer and accommodation pause mode
- Assignment submission with text/file (10MB limit)
- Course discussions (create thread, comment, close thread)
- Certificate generation and verification

### Instructor Tools
- Instructor dashboard
- Course creation and management
- Course analytics (placeholder)

### Admin Panel
- Platform overview
- User and course management (placeholder)
- System-wide analytics

## 🔧 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Form Handling**: React Hook Form
- **Validation**: Zod
- **UI Components**: Custom components with Tailwind
- **Icons**: Lucide React

## 🌐 API Integration

The frontend is designed to work with the backend API specified in `openapi.json`. Key endpoints:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /courses` - List courses
- `GET /courses/:id` - Get course details
- `POST /courses/:id/enroll` - Enroll in course
- `GET /enrollments` - Get user enrollments

## 🎨 UI/UX Features

- Dark mode support (configured, toggle to be added)
- Responsive design (mobile, tablet, desktop)
- Accessible components
- Loading states and error handling
- Clean, modern interface

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | `http://localhost:8080/v1` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `Sinau 2.0` |
| `NEXT_PUBLIC_APP_URL` | Frontend URL | `http://localhost:3000` |

## 🚧 Next Steps for Enhancement

### Phase 1 Improvements
- Add richer markdown rendering with syntax highlighting and callouts
- Add direct file-upload endpoint integration for assignment attachments
- Add retry/offline recovery UX for progress syncing

### Phase 2 Features
- Payment integration (Midtrans)
- Notification system

### Phase 3 Features
- Advanced analytics dashboards
- Social login (OAuth)
- Advanced search with Elasticsearch
- PWA support

## 🐛 Troubleshooting

### Common Issues

**Cannot find module errors:**
```bash
npm install
```

**TypeScript errors:**
```bash
npm run type-check
```

**Port already in use:**
```bash
# Change port in package.json or kill the process
lsof -ti:3000 | xargs kill
```

## 📄 License

This project is part of Sinau 2.0 LMS.

## 👥 Contributing

Please refer to `prd.md` for the full product requirements and development guidelines.

## 📞 Support

For issues, please check:
1. Backend API is running and accessible
2. Environment variables are correctly set
3. Dependencies are properly installed

---

**Built with ❤️ using Next.js 14 and TypeScript**
