# Saly AI - Luxury Arabic AI Chat Experience

## Overview

Saly AI is a luxury-themed AI chat application designed for Arabic-speaking users. The platform features a VIP access code system for authentication, an admin dashboard for managing access codes, and AI-powered chat with image generation capabilities. The application uses a modern React frontend with a Node.js/Express backend, PostgreSQL database, and integrates with OpenAI for chat completions and image generation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, built using Vite
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state, local React state for UI
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom luxury theme (dark mode, royal blue primary, gold accents)
- **Animations**: Framer Motion for smooth page transitions
- **Typography**: Playfair Display (serif headings) and Manrope (sans-serif body)

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Build**: Custom build script using esbuild for server, Vite for client
- **API Structure**: RESTful endpoints under `/api/*` prefix
- **Authentication**: Dual auth system:
  - Replit OAuth for admin users (using openid-client and Passport.js)
  - Access code validation for child/end users (custom token-based)

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` with models split into `shared/models/`
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Key Tables**:
  - `users` and `sessions` - Replit Auth user management
  - `access_codes` - VIP/standard access codes for end users
  - `child_sessions` - Device tracking for code-based logins
  - `conversations` and `messages` - Chat history storage
  - `settings` - User/code-specific preferences (theme, voice)

### API Structure
Routes are defined in `shared/routes.ts` using Zod schemas for validation:
- `/api/auth/code` - Validate access codes for child users
- `/api/admin/*` - Admin dashboard endpoints (stats, code management)
- `/api/conversations/*` - Chat conversation CRUD
- `/api/generate-image` - AI image generation
- `/api/auth/user` - Get authenticated admin user
- `/api/settings/:entityId` - User preferences

### Replit Integrations
The `server/replit_integrations/` directory contains modular integrations:
- **auth/**: Replit OAuth setup, session management, user storage
- **chat/**: Conversation and message storage, OpenAI chat completions with SSE streaming
- **image/**: OpenAI image generation (gpt-image-1 model)
- **batch/**: Utility for batch processing with rate limiting and retries

## External Dependencies

### AI Services
- **OpenAI API**: Used for chat completions and image generation
  - Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables
  - Uses `gpt-image-1` model for image generation

### Database
- **PostgreSQL**: Primary data store
  - Connection via `DATABASE_URL` environment variable
  - Drizzle ORM for type-safe queries
  - Drizzle Kit for migrations (`npm run db:push`)

### Authentication
- **Replit OIDC**: OAuth provider for admin authentication
  - Configured via `ISSUER_URL` (defaults to https://replit.com/oidc)
  - Requires `REPL_ID` and `SESSION_SECRET` environment variables

### Key npm Dependencies
- `drizzle-orm` / `drizzle-zod` - Database ORM and schema validation
- `express-session` / `connect-pg-simple` - Session management
- `passport` / `openid-client` - OAuth authentication
- `@tanstack/react-query` - Data fetching and caching
- `framer-motion` - Animations
- `date-fns` - Date formatting
- `zod` - Runtime type validation