# Sweet Shop Management System - Design Guidelines

## Design Approach

**Reference-Based Design** drawing inspiration from modern e-commerce platforms (Shopify, Etsy) and food delivery apps (DoorDash, Uber Eats), with custom interactive elements for the landing experience.

## Core Design Principles

1. **Delightful & Appetizing** - Celebrate the joy of sweets through playful interactions and inviting visuals
2. **Clear Hierarchy** - Distinguish between public browsing, user actions, and admin controls
3. **Trust & Professionalism** - Balance playfulness with e-commerce credibility

## Typography

**Font Stack:**
- Primary: 'Plus Jakarta Sans' (headings, UI) - modern, friendly, rounded
- Secondary: 'Inter' (body text, data) - clean, readable

**Scale:**
- Hero Headline: text-6xl to text-7xl, font-bold
- Section Headings: text-4xl, font-bold
- Product Names: text-xl, font-semibold
- Body Text: text-base, font-normal
- Labels/Meta: text-sm, font-medium
- Admin Tables: text-sm, font-normal

## Layout System

**Spacing Units:** Tailwind primitives of 4, 6, 8, 12, 16, 20, 24
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Card gaps: gap-6 to gap-8
- Container max-width: max-w-7xl

## Component Library

### Landing Page (Public)

**Animated Hero Section:**
- Full viewport height (min-h-screen)
- Sweet images float and form the application name ("Sweet Shop" or app name)
- Proximity animation: sweet images move/scale based on cursor position
- 15-20 sweet images arranged in letter shapes
- Subtle parallax effect on scroll
- CTA button (blurred background): "Browse Sweets" or "Get Started"
- Navigation: transparent header with logo, "Login", "Sign Up"

**Features Section:**
- 3-column grid showcasing: "Fresh Sweets Daily", "Easy Ordering", "Admin Dashboard"
- Icon + heading + short description per feature
- Sweet-themed icons (candy, shopping bag, dashboard)

**Popular Sweets Preview:**
- 4-column product grid (responsive to 2-col on tablet, 1-col mobile)
- Product cards with image, name, price, "Add to Cart" preview
- "View All Sweets" CTA button

### Authentication Pages

**Login/Register Forms:**
- Centered card layout (max-w-md)
- Sweet-themed illustration or image on the side (desktop only)
- Input fields: email, password, (name for register)
- Primary button: "Sign In" / "Create Account"
- Link to toggle between login/register
- Minimal, clean forms with focus states

### Sweet Catalog (User Dashboard)

**Header:**
- Logo, search bar (prominent), cart icon, user menu dropdown
- Sticky positioning for easy access

**Filter Sidebar:**
- Category checkboxes (Chocolate, Gummy, Hard Candy, Lollipops, etc.)
- Price range slider
- Collapsible on mobile

**Product Grid:**
- 3-4 column responsive grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4)
- Product cards:
  - High-quality sweet image (aspect-ratio-square, object-cover)
  - Sweet name (text-lg, font-semibold)
  - Category badge (pill-shaped, subtle background)
  - Price (text-xl, font-bold)
  - Quantity indicator (text-sm, "In Stock: X" or "Out of Stock")
  - "Purchase" button (disabled/greyed when quantity = 0)
  - Hover effect: subtle lift (transform scale-105) and shadow increase

**Search Results:**
- Same grid layout
- "Showing X results for 'query'" heading
- Clear filters option

### Admin Dashboard

**Navigation:**
- Sidebar layout with icon + label navigation
- Sections: "All Sweets", "Add Sweet", "Inventory", "Users" (if needed)

**Sweet Management Table:**
- Data table with columns: Image (thumbnail), Name, Category, Price, Quantity, Actions
- Row actions: Edit (pencil icon), Delete (trash icon)
- Sortable columns
- Search and filter controls above table

**Add/Edit Sweet Form:**
- Two-column form layout
- Fields: Name, Category (dropdown), Price (number input), Quantity, Image URL/Upload
- Image preview on the right side
- "Save Sweet" and "Cancel" buttons

**Restock Interface:**
- Quick restock modal or inline input
- Quantity adjustment (+/- controls or direct input)
- Confirmation button

## Images

**Landing Page Hero:**
- 15-20 high-quality sweet images (candies, chocolates, lollipops, gummy bears)
- Transparent PNG or clean cut-out images preferred
- Varied sizes to create letter shapes
- Examples: colorful lollipops, chocolate bars, wrapped candies, gummy bears

**Product Catalog:**
- Real sweet product images for each item
- Square aspect ratio (1:1) for consistency
- High resolution, well-lit, appetizing photography
- White or minimal backgrounds

**Authentication Pages:**
- Sweet-themed illustration (candy shop interior, colorful sweets pattern)
- Positioned left or right of form (desktop only)

**Feature Icons:**
- Candy/sweet icons, shopping bag, admin panel dashboard icon
- Simple, line-style or filled icons from Heroicons or similar

## Interactions & Animations

**Landing Page:**
- Proximity animation on sweet images (transforms based on cursor distance)
- Smooth letter formation on page load (stagger animation)
- Gentle floating animation when idle

**Product Cards:**
- Hover: scale-105, shadow elevation increase
- Image zoom on hover (scale-110 within container)
- Smooth transitions (transition-all duration-300)

**Buttons:**
- Hover: slight scale and shadow increase
- Disabled state: opacity-50, cursor-not-allowed
- Blurred backgrounds for hero CTAs (backdrop-blur-md)

**General:**
- Smooth page transitions
- Loading states for data fetching
- Toast notifications for purchase/restock confirmations

## Accessibility

- All images have alt text describing the sweet
- Form inputs with proper labels and aria-labels
- Keyboard navigation throughout
- Focus indicators on interactive elements (ring-2 ring-offset-2)
- Sufficient color contrast for text readability
- Screen reader friendly table structures

## Responsive Behavior

**Desktop (lg+):** Full multi-column layouts, sidebar visible
**Tablet (md):** 2-column grids, collapsible sidebar
**Mobile (base):** Single column, hamburger menu, stacked forms

Grid breakpoints consistently applied across all views.