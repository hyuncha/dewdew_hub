# dewdew-hub

## Overview

dewdew-hub is a multi-business hub platform that serves as a top-level website for showcasing 6 different business models. The main domain (dewdew.com) displays a rotating carousel of business landing pages that auto-rotate every 30 seconds. Each business model has its own dedicated landing page accessible via path-based routing (e.g., /ktown, /comcleaners) with plans for subdomain support in production. An admin panel allows content management for landings, projects, feedback, announcements, and site settings.

### Key Features
- **Multi-language support (i18n)**: English, Korean, Spanish (Mexico) with language selector
- **Analytics dashboard**: Page views, CTA clicks, and conversion tracking
- **Dynamic SEO**: Auto-generated sitemap.xml, robots.txt, and dynamic meta tags
- **Markdown support**: Rich content rendering for landing pages
- **Admin dashboard**: Full CRUD for landings, projects, announcements, feedback, and settings

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: TailwindCSS with CSS variables for theming (supports light/dark mode)
- **Design System**: Premium SaaS aesthetic inspired by Vercel, Linear, and Stripe with Inter font family

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with JSON responses
- **Session Management**: Express-session with MemoryStore (development) or connect-pg-simple (production)
- **Build Process**: esbuild for server bundling, Vite for client bundling

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema Location**: shared/schema.ts contains all table definitions
- **Validation**: Zod schemas generated from Drizzle schemas via drizzle-zod

### Key Data Models
- **Landings**: Business model landing pages with title, slug, summary, hero image, rotation order, and active status
- **Projects**: External projects linked to landings
- **AdminUsers**: Credential-based authentication for admin access
- **Feedback**: User-submitted feedback with status tracking
- **Announcements**: Site-wide announcements with active status
- **SiteSettings**: Key-value configuration store

### Authentication
- Admin-only authentication using session-based credentials
- Password hashing with SHA-256
- Protected routes under /admin requiring authenticated sessions

### Project Structure
```
client/          # React frontend
  src/
    components/  # UI components including shadcn/ui
    pages/       # Route pages (home, landing, admin)
    lib/         # Utilities, query client, theme provider
    hooks/       # Custom React hooks
server/          # Express backend
  index.ts       # Server entry point
  routes.ts      # API route definitions
  storage.ts     # Database operations interface
  db.ts          # Drizzle database connection
shared/          # Shared code between client/server
  schema.ts      # Drizzle schema definitions
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via DATABASE_URL environment variable
- **Drizzle Kit**: Database migrations and schema pushing (npm run db:push)

### Third-Party Libraries
- **Radix UI**: Accessible component primitives for shadcn/ui
- **TanStack Query**: Data fetching and caching
- **Embla Carousel**: Carousel component for landing page rotation
- **Lucide React**: Icon library
- **date-fns**: Date manipulation utilities

### Development Tools
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **TypeScript**: Type checking across the codebase

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay in development
- **@replit/vite-plugin-cartographer**: Replit code navigation
- **@replit/vite-plugin-dev-banner**: Development environment indicator

## Routes

### Public Routes
- `/` - Home page with auto-rotating carousel (30 second intervals)
- `/:slug` - Individual landing pages (e.g., /ktown, /comcleaners, /music, /tech, /culinary, /strategy)
- `/sitemap.xml` - Dynamic XML sitemap
- `/robots.txt` - Robots file for search engines

### Admin Routes (Protected)
- `/admin/login` - Admin login page
- `/admin/landings` - Manage landing pages
- `/admin/projects` - Manage projects
- `/admin/feedback` - View user feedback
- `/admin/announcements` - Manage announcements
- `/admin/settings` - Site settings

## API Endpoints

### SEO
- `GET /sitemap.xml` - Dynamic XML sitemap with all active landing pages
- `GET /robots.txt` - Robots.txt with sitemap reference

### Public API
- `GET /api/landings` - Get active landings for carousel
- `GET /api/landings/slug/:slug` - Get landing by slug
- `GET /api/landings/:landingId/projects` - Get projects for a landing
- `POST /api/feedback` - Submit feedback
- `GET /api/announcements` - Get active announcements
- `GET /api/settings` - Get site settings
- `POST /api/analytics/track` - Track page views and CTA clicks

### Admin
- `POST /api/admin/login` - Login
- `POST /api/admin/logout` - Logout
- `GET /api/admin/me` - Check auth status
- `GET/POST/PATCH/DELETE /api/admin/landings` - CRUD for landings
- `GET/POST/PATCH/DELETE /api/admin/projects` - CRUD for projects
- `GET/PATCH/DELETE /api/admin/feedback` - Manage feedback
- `GET/POST/PATCH/DELETE /api/admin/announcements` - CRUD for announcements
- `POST /api/admin/settings` - Update site settings
- `POST /api/admin/seed` - Initialize sample data

## Development Commands
- `npm run dev` - Start development server (frontend + backend on port 5000)
- `npm run db:push` - Push schema changes to database
- `npm run build` - Build for production

## Admin Access
Default admin credentials (created via seed endpoint):
- Email: admin@dewdew.com
- Password: admin123

## Hero Images
Generated images for each business model stored in `attached_assets/generated_images/`:
- korean_town_business_district.png
- commercial_cleaning_services.png
- music_studio_production.png
- tech_consulting_office.png
- culinary_business_kitchen.png
- business_consulting_boardroom.png