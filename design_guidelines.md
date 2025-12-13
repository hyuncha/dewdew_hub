# Design Guidelines for dewdew-hub

## Design Approach

**Hybrid Reference Approach**: Drawing inspiration from premium SaaS platforms (Linear, Vercel) combined with portfolio showcase sites (Behance, Dribbble). Focus on clean, modern aesthetics that emphasize content while maintaining sophisticated visual hierarchy.

**Core Principle**: Each business model landing should feel distinct yet unified through consistent structural patterns and spacing systems.

## Typography

- **Display**: Inter or Manrope (Google Fonts) - weights 700, 800
  - Hero headlines: text-5xl md:text-6xl lg:text-7xl font-bold
  - Section titles: text-3xl md:text-4xl lg:text-5xl font-bold
- **Body**: Inter or DM Sans - weights 400, 500, 600
  - Primary text: text-base md:text-lg
  - Secondary/captions: text-sm md:text-base
  - Large body (value props): text-lg md:text-xl

## Layout System

**Spacing Units**: Tailwind units 4, 6, 8, 12, 16, 20, 24, 32
- Component padding: p-6 md:p-8 lg:p-12
- Section spacing: py-16 md:py-20 lg:py-32
- Grid gaps: gap-6 md:gap-8 lg:gap-12
- Container max-width: max-w-7xl mx-auto px-4 md:px-6 lg:px-8

## Component Library

### Home Page (Rotation Hub)
**Hero Carousel Section** (h-screen on desktop, min-h-screen on mobile)
- Full-viewport immersive cards with background images
- Overlay gradient for text readability
- Large headline + tagline + CTA button with backdrop-blur-md
- Navigation dots at bottom (gap-2, w-2 h-2 rounded-full)
- Prev/Next arrow buttons (fixed left/right positioning)
- Auto-play toggle (top-right corner, icon button)

**Layout**: Single full-screen card that transitions, not multi-column grid

### Landing Pages (Individual Business Models)

**Hero Section** (min-h-[70vh])
- Large hero image with subtle overlay
- Headline + 2-line summary + primary CTA
- Breadcrumb navigation above headline

**Value Propositions** (3-column grid on desktop)
- grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Each card: icon + title + 2-3 line description
- Cards have subtle borders and hover lift effect

**Gallery/Screenshots** (asymmetric masonry or 2-column)
- Images with rounded corners (rounded-xl)
- Lightbox interaction on click
- Staggered heights for visual interest

**FAQ Section** (single column, max-w-3xl)
- Accordion-style expandable items
- Question as trigger, answer in collapsed content

**CTA Footer Section**
- Centered content with background treatment
- Secondary CTA to related projects/hub
- Social proof element if applicable

### Admin Interface
**Dashboard Layout**
- Sidebar navigation (w-64) with icons + labels
- Main content area with data tables
- Card-based stats overview at top
- Forms use standard shadcn/ui components

**Tables**: Striped rows, sticky headers, action buttons per row
**Forms**: Label above input, full-width inputs, clear validation states

## Images

**Hero Images**: Required for both home rotation and individual landings
- Home carousel: 6 distinct hero images (1920x1080 minimum), representative of each business
- Landing heroes: Full-width background images with 40% opacity overlay
- Gallery: 4-8 supporting images per landing (various sizes)
- Image treatment: Subtle gradients, never raw images directly

**Placement**:
- Home: Background of each rotating card
- Landings: Hero background + dedicated gallery section mid-page
- Admin: Thumbnail previews in CRUD tables

## Animations

**Minimal & Purposeful**:
- Carousel transitions: Fade + slight slide (300ms ease-in-out)
- Card hovers: translate-y-1 with shadow change (200ms)
- Page transitions: Simple fade (150ms)
- No scroll-triggered animations
- No parallax effects

## Navigation

**Public Header** (sticky top-0, backdrop-blur)
- Logo left, navigation center, CTA right
- Mobile: Hamburger menu with slide-in drawer
- Transparent on hero, solid on scroll

**Footer** (py-12 md:py-16)
- 4-column grid (About, Links, Projects, Newsletter)
- Social icons row
- Copyright bottom center

## Accessibility

- Focus states: ring-2 ring-offset-2 on all interactive elements
- ARIA labels on icon-only buttons
- Semantic HTML throughout (nav, main, section, article)
- Form labels always visible, never placeholder-only
- Minimum 44x44px touch targets