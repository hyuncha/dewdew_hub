# Design Guidelines: dewdew-hub

## Design Approach

**Reference-Based Strategy**: Drawing inspiration from premium portfolio hubs like Behance, agency showcases like Vercel, and product launchers like Product Hunt. The design emphasizes visual storytelling, smooth transitions, and premium polish befitting a multi-venture showcase hub.

**Core Principles**:
- **Visual Hierarchy**: Bold typography and generous whitespace guide attention
- **Modular Flexibility**: Each of 6 business models can have distinct personality while maintaining cohesive system
- **Premium Polish**: Subtle shadows, smooth transitions, refined details
- **Clarity First**: Despite rotation feature, navigation must always be obvious

## Typography System

**Font Stack**: 
- Primary: Inter (Google Fonts) - for UI, body text, navigation
- Display: Cal Sans or Lexend (Google Fonts) - for hero headlines, large impact text

**Hierarchy**:
- Hero Headlines: text-5xl md:text-7xl, font-bold, tracking-tight
- Section Headings: text-3xl md:text-4xl, font-semibold
- Subsection Headings: text-xl md:text-2xl, font-medium
- Body Text: text-base md:text-lg, leading-relaxed
- Small Text/Labels: text-sm, font-medium, uppercase tracking-wide

## Layout System

**Spacing Primitives**: Use Tailwind units of 4, 8, 12, 16, 24 consistently
- Component padding: p-4, p-8
- Section spacing: py-12 md:py-24
- Grid gaps: gap-4, gap-8, gap-12
- Container max-width: max-w-7xl with px-4 md:px-8

**Responsive Grid**:
- Mobile: Single column, stack all elements
- Tablet: grid-cols-2 for features/cards
- Desktop: grid-cols-3 for project showcases, grid-cols-2 for split content

## Component Library

### Navigation
- Sticky header with backdrop-blur-md
- Logo (left), navigation links (center), Admin/Login button (right)
- Mobile: Hamburger menu with slide-in drawer
- Height: h-16, with shadow-sm on scroll

### Hero Sections (Home Rotation + Individual Landings)
- Full viewport hero (min-h-screen) with large hero image as background
- Large headline + subheadline + CTA button layout
- For rotating home: Cards overlay with frosted glass effect (backdrop-blur-lg, bg-white/10)
- Rotation controls: Dot navigation (bottom center), prev/next arrows (sides), auto-play toggle (top-right corner)
- CTA buttons on images: Use backdrop-blur-md with bg-white/20 treatment

### Feature Cards (3-5 Value Propositions)
- Grid layout: grid-cols-1 md:grid-cols-3
- Each card: p-8, rounded-2xl, border border-gray-200, hover:shadow-xl transition
- Icon (top) + Heading + Description structure
- Icons from Lucide React, size-8

### Gallery/Screenshot Showcase
- Masonry-style grid OR horizontal scrolling carousel
- Images: rounded-xl, shadow-lg
- Lightbox interaction on click

### FAQ Section
- Accordion pattern using shadcn Accordion component
- Questions: font-medium text-lg
- Answers: text-gray-600 leading-relaxed

### CTA Sections
- Prominent, centered layout with py-16 md:py-24
- Large heading + supporting text + button(s)
- Can include background patterns or subtle gradients

### Admin Interface
- Clean, data-dense dashboard aesthetic
- Left sidebar navigation (Landings, Projects, Feedback, Announcements, Settings)
- Table views for lists with action buttons
- Forms: Two-column layout on desktop, single on mobile
- Status badges for active/inactive states
- Drag handles for reordering (rotation order)

### Buttons
- Primary: Filled, rounded-lg, px-6 py-3, font-medium
- Secondary: Outlined with border-2
- Ghost: Transparent with hover background
- All buttons: Implement own hover/active states
- Buttons on images: backdrop-blur-md bg-white/20 (no custom hover states)

### Forms
- Labels: text-sm font-medium mb-2
- Inputs: border rounded-lg p-3, focus:ring-2
- Spacing between fields: space-y-6

## Rotation & Transition System

**Auto-Rotation Behavior**:
- Smooth fade transitions (duration-700)
- Progress indicator showing time until next rotation
- Pause on user interaction (hover or manual control)
- Resume with visible auto-play toggle button

**Manual Controls**:
- Arrow buttons: Absolute positioned, size-12, rounded-full with backdrop-blur
- Dot navigation: Flex row with gap-2, active dot is larger/distinct
- Auto toggle: Top-right, small pill button with play/pause icon

## Image Strategy

**Required Images**:
1. **Hero Background (Home)**: Large, high-quality abstract/tech background for main rotating showcase (1920x1080)
2. **Landing Hero Images (6)**: Distinct hero images for each of the 6 business models - each should reflect the business personality (1920x1080 each)
3. **Feature/Value Icons**: Use Lucide icons, no custom images needed
4. **Gallery/Screenshots**: Each landing needs 3-5 product screenshots or relevant imagery (variable sizes, typically 1200x800)
5. **Admin Dashboard**: No specific images needed, uses tables and forms

**Image Treatment**:
- All images: rounded-xl or rounded-2xl
- Hero images: Cover entire section with overlay gradient for text legibility
- Gallery images: Object-cover with consistent aspect ratios

## Admin-Specific Design

- Clean, minimal sidebar with icon + label navigation
- Data tables: Striped rows, hover states, inline action buttons
- Forms: Clear labels, validation states (green/red borders)
- File upload: Drag-drop zone with preview
- Toast notifications for success/error states
- Confirm dialogs for destructive actions

## Accessibility & Responsive Design

- All interactive elements: min h-11 touch targets
- Focus states: ring-2 ring-offset-2
- Color contrast: Minimum WCAG AA compliance
- Mobile: Stack all grids to single column
- Tablet: Two-column layouts
- Desktop: Full multi-column with sidebars

This system creates a premium, flexible hub that showcases each business venture with polish while maintaining operational simplicity through the admin interface.