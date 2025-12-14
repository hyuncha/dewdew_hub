# Design Guidelines for dewdew-hub

## Design Approach: Premium SaaS Hub

**Selected Approach**: Reference-Based (Inspired by Vercel, Linear, and Stripe)
- Combines Vercel's sophisticated polish with Linear's crisp typography
- Emphasizes content hierarchy and smooth, professional interactions
- Premium feel suitable for a multi-business hub platform

## Typography

**Font Stack**: 
- Primary: Inter (via Google Fonts)
- Headings: 700 (bold), 600 (semibold)
- Body: 400 (regular), 500 (medium)

**Scale**:
- Hero Headline: text-5xl md:text-7xl (large, impactful)
- Section Titles: text-3xl md:text-4xl
- Card Titles: text-xl md:text-2xl
- Body Text: text-base md:text-lg
- Small Text: text-sm

**Hierarchy**: Bold headlines with generous spacing, medium-weight body copy for readability

## Layout System

**Spacing Primitives**: Use Tailwind units of 4, 6, 8, 12, 16, 24
- Component padding: p-4 to p-8
- Section spacing: py-16 md:py-24
- Card gaps: gap-6 md:gap-8
- Container max-width: max-w-7xl

**Grid Strategy**:
- Hub/Home: Single full-viewport card display with navigation controls
- Landing Pages: 2-column feature grids (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Admin: Dense data tables with clear visual separation

## Component Library

### Navigation
- Minimal header: Logo left, Admin link right
- Fixed/sticky positioning on scroll
- Mobile: Hamburger menu with slide-out drawer
- Rotation controls: Prev/Next arrows, dot indicators, Auto toggle (play/pause)

### Cards (Business Model Display)
- Large hero cards with gradient overlays on images
- Title, summary, CTA button overlaid on hero image
- Smooth transitions between rotations (fade or slide)
- Rounded corners (rounded-2xl)
- Subtle shadow (shadow-xl)

### Landing Page Sections
- **Hero**: Full-width with large image, title, summary, primary CTA
- **Value Propositions**: 3-column grid of icon + title + description cards
- **Gallery**: Masonry or grid layout for screenshots
- **FAQ**: Accordion-style with smooth expand/collapse
- **CTA Section**: Centered with button leading to linked projects

### Admin Interface
- Sidebar navigation (fixed left)
- Data tables with row actions (edit/delete/reorder)
- Form layouts: 2-column on desktop, single-column mobile
- Drag-and-drop visual feedback for rotation ordering
- Image upload with preview
- Toggle switches for active/inactive states

### Buttons
- Primary: Solid with hover lift effect
- Secondary: Outlined
- Ghost: Text-only for tertiary actions
- Sizes: Small (admin), Medium (default), Large (hero CTAs)
- When on images: Apply backdrop-blur-md with semi-transparent background

### Forms
- Floating labels or top-aligned labels
- Clear validation states (error borders, success icons)
- File upload with drag-and-drop zone
- Rich text editor for markdown content

### Feedback Elements
- Toast notifications (top-right)
- Loading states: Skeleton screens for content, spinners for actions
- Empty states: Friendly illustrations with clear CTAs
- Error states: Helpful messages with retry options

## Animations

**Minimal & Purposeful**:
- Card rotation transitions: 500ms fade with slight scale
- Button hover: Subtle lift (translateY -2px)
- Modal/drawer entry: Slide and fade
- Form validation: Shake on error
- NO continuous animations or distracting effects

## Responsive Behavior

**Breakpoints**:
- Mobile: Default (< 768px)
- Tablet: md: (768px+)
- Desktop: lg: (1024px+)

**Key Adaptations**:
- Hero text: Reduce size significantly on mobile
- Navigation: Collapse to hamburger on mobile
- Grids: Stack to single column on mobile
- Admin sidebar: Collapse to icon-only or hidden with toggle
- Card controls: Touch-friendly sizing (min 44px tap targets)

## Images

**Required Images**:
1. **6 Business Hero Images**: One for each business model landing (ktown, comcleaners, music, etc.)
   - Dimensions: 1920x1080 minimum
   - Style: Professional, vibrant, relevant to each business
   - Placement: Hero sections with gradient overlay

2. **Value Proposition Icons**: 3-5 custom icons per landing
   - Style: Line icons or minimal filled
   - Placement: Feature grid sections

3. **Admin Dashboard**: Optional branded empty state illustrations

**Treatment**: All hero images use subtle dark gradient overlay (from transparent to black/20%) for text legibility

## Accessibility

- ARIA labels on all interactive rotation controls
- Keyboard navigation: Arrow keys for prev/next, Space for auto-play toggle
- Focus indicators: Visible ring on all interactive elements
- Color contrast: WCAG AA minimum on all text
- Form labels: Always associated with inputs
- Auto-rotation: Pausable and respects prefers-reduced-motion

## Page-Specific Designs

### Home/Hub Page
- Full-viewport card showcase (80vh min-height)
- Floating controls: Arrows (left/right edges), dots (bottom center), auto-play (top-right)
- Smooth 30-second auto-rotation with progress indicator
- Mobile: Swipe gestures for navigation

### Individual Landing Pages
- Hero: 60vh with large title overlaid on image
- Features: 3-column grid with icons, titles, 2-3 sentence descriptions
- Gallery: 2-3 column responsive grid
- FAQ: Single-column accordion, max-width-3xl centered
- Footer CTA: Full-width section with linked project buttons

### Admin Dashboard
- Left sidebar: Navigation menu (Landings, Projects, Feedback, Settings)
- Main content: Table/grid view with quick actions
- Edit modal/page: Form with live preview
- Drag handles for reordering with visual feedback
- Bulk actions toolbar when items selected