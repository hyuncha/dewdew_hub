# Design Guidelines for dewdew-hub

## Design Approach

**Reference-Based Approach**: Draw inspiration from Linear (clean typography, generous spacing), Stripe (premium minimalism, confident layouts), and Vercel (modern SaaS aesthetics, smooth transitions). This hub requires a sophisticated, professional aesthetic that elevates each business model while maintaining cohesive brand identity.

**Core Design Principles**:
- Premium sophistication with breathing room
- Confident, bold presentation of each venture
- Seamless transitions that feel intentional, not jarring
- Information hierarchy that guides discovery
- Consistency across all 6 business models while allowing individual character

---

## Typography System

**Font Stack**: 
- Primary: Inter (via Google Fonts CDN) - clean, modern, excellent readability
- Monospace: JetBrains Mono (for admin/technical elements)

**Type Scale**:
- Hero Headlines: text-6xl md:text-7xl lg:text-8xl, font-bold, tracking-tight
- Section Titles: text-4xl md:text-5xl, font-bold
- Subsection Headers: text-2xl md:text-3xl, font-semibold
- Body Large: text-lg md:text-xl, leading-relaxed
- Body: text-base, leading-relaxed
- Small/Meta: text-sm, tracking-wide, uppercase for labels

**Hierarchy Rules**:
- Maximum 2 weights per page (regular 400, bold 700)
- Consistent line-height: 1.5 for body, 1.2 for headings
- Letter spacing: tight for large headings, wide for small uppercase labels

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **4, 6, 8, 12, 16, 24, 32** consistently
- Component padding: p-6 (mobile), p-8 (tablet), p-12 (desktop)
- Section spacing: py-16 md:py-24 lg:py-32
- Card gaps: gap-6 (mobile), gap-8 (desktop)
- Element spacing: space-y-4 for tight groups, space-y-8 for sections

**Grid System**:
- Main container: max-w-7xl mx-auto px-4 md:px-6 lg:px-8
- Content containers: max-w-4xl for text-heavy content
- Feature grids: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8

**Responsive Breakpoints**:
- Mobile-first approach
- Tablet: md (768px) - 2 columns for features
- Desktop: lg (1024px) - 3-4 columns, expanded spacing
- Wide: xl (1280px) - maximum content width

---

## Component Library

### Home Page - Rotation Showcase
**Hero Carousel Section**:
- Full viewport height (min-h-screen) with centered content
- Large hero image background with gradient overlay
- Centered content: Title + Summary + CTA
- Controls positioned bottom-center: Prev/Next arrows, dot navigation, auto-play toggle
- Smooth fade transitions (300ms) between business models
- Progress indicator showing rotation countdown

**Navigation Controls**:
- Circular buttons with backdrop-blur-md background
- Dot indicators (h-2 w-2 rounded-full) with active state scaling
- Auto-play toggle with icon (Play/Pause from lucide-react)

### Individual Landing Pages
**Hero Section**:
- Height: min-h-[80vh]
- Layout: Two-column on desktop (60/40 split), stacked mobile
- Left: Headline, summary (2-3 sentences), primary CTA, secondary link
- Right: Hero image with rounded-2xl, subtle shadow-2xl
- Background: Subtle gradient or solid tone

**Value Propositions Section**:
- Grid: 3 columns desktop, 1 column mobile
- Each card: Icon (h-12 w-12), title, description
- Cards: Bordered or subtle background, rounded-xl, p-6

**Gallery Section**:
- Masonry-style grid or horizontal scroll on mobile
- Images: aspect-video, rounded-lg, shadow-lg
- Hover: subtle scale transform (scale-105)

**FAQ Section**:
- Accordion pattern using shadcn/ui Accordion
- Max-width: max-w-3xl mx-auto
- Clean dividers, generous padding

**CTA Section**:
- Background: Contrasting from main page
- Centered content: Headline + CTA buttons
- Linked projects displayed as cards with external link icons

### Admin Dashboard
**Layout**:
- Sidebar navigation (fixed, w-64) with logo, main sections
- Main content: p-8, max-w-full
- Tables: shadcn/ui Table component, alternating row backgrounds
- Forms: Two-column layout on desktop, single column mobile

**CRUD Components**:
- List view: Table with action buttons (Edit/Delete/Toggle)
- Edit forms: Card-based layout, clear field labels, inline validation
- Drag-and-drop reordering: Visual indicators, smooth transitions
- Image uploads: Preview thumbnails, drag-drop zone

**Admin Typography**: 
- Utilitarian and clear
- Form labels: text-sm font-medium
- Headings: text-2xl font-bold
- Table headers: text-xs uppercase tracking-wide

---

## Navigation & Footer

**Main Navigation** (Public):
- Fixed header: backdrop-blur-md, border-b
- Logo left, navigation center, CTA right
- Mobile: Hamburger menu with slide-in drawer

**Footer**:
- Three-column grid (desktop), stacked (mobile)
- Columns: About/Links, Projects, Contact/Social
- Social icons from lucide-react (h-5 w-5)
- Copyright and legal links at bottom

---

## Animations & Interactions

**Use Sparingly**:
- Hero carousel transitions: Fade with 300ms duration
- Card hover: Subtle lift (translate-y-1) + shadow increase
- CTA buttons: Standard button hover states only
- Page transitions: None (instant navigation)
- Loading states: Skeleton components from shadcn/ui

**Forbidden**:
- Scroll-triggered animations
- Parallax effects
- Auto-playing videos
- Excessive motion

---

## Images

**Required Images**:
1. **Hero backgrounds** (6 images): One for each business model on home carousel - abstract, modern, high-quality (1920x1080)
2. **Landing hero images** (6 images): Representative visuals for each business model (1200x800)
3. **Gallery images** (3-4 per landing): Screenshots, product shots, or contextual imagery
4. **Logo**: Wordmark or symbol, SVG format

**Image Treatment**:
- Hero backgrounds: Gradient overlay (opacity-60) for text readability
- Landing images: Rounded corners (rounded-2xl), subtle shadows
- Gallery: Consistent aspect ratios (16:9 or 4:3)
- Optimized formats (WebP preferred)

---

## Accessibility & Polish

- Color contrast: Minimum WCAG AA (4.5:1 for text)
- Focus states: Prominent ring with offset (ring-2 ring-offset-2)
- Keyboard navigation: All interactive elements accessible via Tab
- Form validation: Inline errors with clear messaging
- Loading states: Skeleton loaders, never blank screens
- Empty states: Helpful messaging with action prompts
- Error states: Clear error messages with recovery options

---

This design system prioritizes premium aesthetics with operational clarity. The home rotation experience should feel like a curated showcase, while individual landings provide depth. The admin panel maintains professionalism without sacrificing usability.