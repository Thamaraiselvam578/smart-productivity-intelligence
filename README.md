  # Attendance & Report Tracker

  An internal employee **Attendance & Report Tracker** web application built with **Next.js 15 (App Router)**, **TypeScript**, **Material UI (MUI v7)**, **Prisma ORM**, and **PostgreSQL**. It enables employees to clock in/out, submit daily work logs and project status reports, track metrics on a visual dashboard, export reports to Excel, and allows administrators to manage employees, domains, designations, and projects.

  ---

  ## Features

  - **Authentication & Role-Based Access**
    - Sign in using Employee ID and password (`bcryptjs` password hashing).
    - Stateless JWT sessions stored in HTTP-only cookies (`jose`), automatically refreshed by `middleware.ts`.
    - Forgot password and token-based reset password workflow with HTML email templates (`email_templates/`).
    - Role-based protection (`admin` vs `employee`) restricting `/others/settings` to admins.
  - **Dashboard & Analytics** (`/dashboard`)
    - Interactive charts powered by `react-apexcharts` (Area, Bar, and Pie charts) with month and year pickers.
    - User attendance/work summaries (`/api/user_summary`) and project timesheet breakdowns (`/api/project_time_sheet`).
  - **Attendance Tracking** (`/attendance`)
    - Daily clock-in and clock-out tracking (`/api/attendance/clockin`, `/api/attendance/clockout`).
    - Automatic `on_time` evaluation against `OFFICE_START_TIME` (`09:45:00` in `constants.ts`) and `clocked_seconds` calculation.
    - Attendance status management (`/api/attendance/[id]/update_status`).
  - **Daily Reports** (`/reports/daily`)
    - Log daily tasks linked to a project, module, sub-module, page URL, requirement type (`New Requirement`, `Changes`, `Bug Fixing`, `Testing`, `Research and Dev (R & D)`), requirement owner, worked duration, completion percentage, status, and deviation reasons.
    - Export filtered date-range reports to `.xlsx` spreadsheets using SheetJS (`xlsx`).
  - **Project Status Reports** (`/reports/project`)
    - Record project/module request types, request descriptions, report descriptions, and worked time.
    - Export project reports to `.xlsx`.
  - **Account & Profile** (`/others/account`)
    - View/update profile information, change password (`/api/profile/update_password`), and upload profile avatars to Supabase Storage (`/api/profile/upload_profile`).
  - **Admin Settings** (`/others/settings`)
    - Tabbed administration panel for managing **Employees**, **Domains**, **Designations**, and **Projects**.

  ---

  ## Tech Stack

  | Layer | Technologies |
  | --- | --- |
  | Framework | Next.js `15.2.4` (App Router), React `19`, TypeScript `5` |
  | UI & Styling | Material UI (`@mui/material` v7, `@mui/icons-material`), Emotion, `react-hot-toast` |
  | Forms & Validation | Formik, `formik-mui`, Yup, Zod |
  | Charts & Dates | `react-apexcharts`, `moment`, `react-multi-date-picker`, `react-time-picker` |
  | Database & ORM | PostgreSQL, Prisma (`@prisma/client` / `prisma` v6.6.0) |
  | Auth & Security | `jose` (HS256 JWT), `bcryptjs` |
  | Email & Exports | `nodemailer` (Gmail SMTP), `xlsx` (Excel export) |
  | Storage | Supabase Storage (profile avatar uploads) |

  ---

  ## Database Schema

  Defined in `prisma/schema.prisma` (initial migration at `prisma/migrations/20250503062351_initial_setup_added/migration.sql`):

  | Model | Purpose | Key Columns & Constraints |
  | --- | --- | --- |
  | `User` | Employee & admin accounts | `id`, `employee_id` (unique), `first_name`, `last_name`, `avatar`, `role` (default `'employee'`), `office_mail` (unique), `personal_mail`, `phone_no` (unique), `dob`, `address`, `password`, `domain_id`, `designation_id`, `verification_token`; composite unique `(employee_id, office_mail, phone_no)` |
  | `Domain` | Engineering/business domains | `id`, `domain_name` (unique) |
  | `Designation` | Employee job titles | `id`, `designation_name` (unique) |
  | `Project` | Tracked company projects | `id`, `project_name` (unique), `project_description` |
  | `Attendance` | Daily clock-in/out records | `id`, `user_id`, `attendance_date`, `in_time`, `out_time`, `clocked_seconds`, `on_time`, `status` |
  | `DailyReport` | Granular daily work logs | `id`, `project_id`, `module_name`, `sub_module_name`, `page_url`, `requirement_type`, `requirement_given_by`, `requirement_given_date`, `total_worked_seconds`, `description` (500), `deviation_reason` (500), `development_type`, `status`, `completed_percent`, `used_in_project`, `report_date`, `user_id` |
  | `ProjectReport` | Project status & request logs | `id`, `project_id`, `module_name`, `report_date`, `request_type`, `request_description`, `report_description`, `total_worked_seconds`, `user_id` |

  All foreign keys use `ON DELETE CASCADE ON UPDATE CASCADE`:
  - `User.domain_id` -> `Domain.id`
  - `User.designation_id` -> `Designation.id`
  - `Attendance.user_id` -> `User.id`
  - `DailyReport.project_id` -> `Project.id`, `DailyReport.requirement_given_by` -> `User.id`, `DailyReport.user_id` -> `User.id`
  - `ProjectReport.project_id` -> `Project.id`, `ProjectReport.user_id` -> `User.id`

  ---

  ## Project Structure

  ```text
  report-tracker/
  ├── app/
  │   ├── (main)/                 # Authenticated application shell & pages
  │   │   ├── attendance/         # Attendance clock-in/out & history page
  │   │   ├── dashboard/          # Analytics dashboard & charts
  │   │   ├── others/
  │   │   │   ├── account/        # User profile & password settings
  │   │   │   └── settings/       # Admin management (Users, Domains, Designations, Projects)
  │   │   └── reports/
  │   │       ├── daily/          # Daily work reports
  │   │       └── project/        # Project status reports
  │   ├── api/                    # Next.js Route Handlers (REST APIs)
  │   │   ├── attendance/
  │   │   ├── daily_reports/
  │   │   ├── designations/
  │   │   ├── domains/
  │   │   ├── forgot_password/
  │   │   ├── mail/
  │   │   ├── media/
  │   │   ├── profile/
  │   │   ├── project_reports/
  │   │   ├── project_time_sheet/
  │   │   ├── projects/
  │   │   ├── refresh/
  │   │   ├── reset_password/
  │   │   ├── signin/
  │   │   ├── user_summary/
  │   │   └── users/
  │   ├── auth/                   # Sign-in & reset password pages
  │   ├── layout.tsx              # Root layout (MUI theme, fonts, Toaster)
  │   └── globals.css
  ├── components/                 # Reusable UI, charts, pickers, modals, sidebar
  ├── context/                    # React Session context
  ├── email_templates/            # HTML templates for user creation & password emails
  ├── hooks/                      # Custom hooks (use-auth, use-session)
  ├── lib/                        # JWT encrypt/decrypt & cookie session helpers
  ├── prisma/
  │   ├── migrations/             # SQL migration history
  │   └── schema.prisma           # PostgreSQL Prisma schema
  ├── public/                     # Static assets & logos
  ├── utils/                      # Axios instance, formatting helpers, Nodemailer helper
  ├── constants.ts                # Office timings & environment-based URLs
  ├── middleware.ts               # Auth & admin route protection
  ├── next.config.ts              # Redirects `/` -> `/dashboard`
  ├── prisma.ts                   # Global PrismaClient singleton
  └── server.js                   # Standalone Next.js production server entry
  ```

  ---

  ## Prerequisites

  - **Node.js** (v20+ recommended) & **npm**
  - **PostgreSQL** database (e.g., local PostgreSQL or Supabase Postgres)
  - **Gmail account with App Password** (for sending onboarding & password reset emails)
  - **Supabase project & Storage bucket** (if using profile avatar uploads)

  ---

  ## Environment Variables

  Create a `.env` (and optionally `.env.local`) file in the project root with the following variables:

  ```env
  # Database (Prisma)
  DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?pgbouncer=true"
  DIRECT_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

  # Authentication
  JWT_SECRET="your-jwt-secret"

  # Application URLs
  NEXT_APP_LOCAL_SERVER_URL="http://localhost:3000"
  NEXT_APP_LIVE_SERVER_URL="https://your-production-domain.com"
  NEXT_PUBLIC_APP_LOCAL_SERVER_URL="http://localhost:3000"
  NEXT_PUBLIC_APP_LIVE_SERVER_URL="https://your-production-domain.com"

  # Email (Nodemailer - Gmail SMTP)
  SMTP_EMAIL="your-email@gmail.com"
  SMTP_APP_PASSWORD="your-gmail-app-password"

  # Supabase Storage (Profile Avatar Uploads)
  SUPABASE_PROJECT_BASE_URL="https://your-project.supabase.co"
  SUPABASE_STORAGE_BUCKET="your-bucket-name"
  SUPABASE_ANON_KEY="your-supabase-anon-key"
  ```

  ---

  ## Getting Started

  1. **Install dependencies:**

    ```bash
    npm install
    ```

  2. **Generate Prisma client and run migrations:**

    ```bash
    npx prisma generate
    npx prisma migrate deploy
    ```

    *(For local development when creating new schema changes, use `npx prisma migrate dev`.)*

  3. **Run the development server:**

    ```bash
    npm run dev
    ```

  4. Open [http://localhost:3000](http://localhost:3000) in your browser. Requests to `/` automatically redirect to `/dashboard` (or `/auth` if unauthenticated).

  ---

  ## Available Scripts

  | Command | Description |
  | --- | --- |
  | `npm run dev` | Start Next.js in development mode |
  | `npm run build` | Build the production Next.js bundle |
  | `npm run start` | Start the Next.js production server |
  | `npm run lint` | Run ESLint checks (`next lint`) |
  | `node server.js` | Run the standalone production server (if built with standalone output) |

  ---

  ## Key API Endpoints

  - **Auth & Profile:** `/api/signin`, `/api/refresh`, `/api/forgot_password`, `/api/reset_password`, `/api/profile`, `/api/profile/update_password`, `/api/profile/upload_profile`
  - **Attendance:** `/api/attendance`, `/api/attendance/clockin`, `/api/attendance/clockout`, `/api/attendance/[id]`, `/api/attendance/[id]/update_status`
  - **Reports & Analytics:** `/api/daily_reports`, `/api/daily_reports/generate`, `/api/project_reports`, `/api/project_reports/generate`, `/api/user_summary`, `/api/project_time_sheet`
  - **Administration:** `/api/users`, `/api/domains`, `/api/designations`, `/api/projects`
