---
name: Obsidian Pulse
colors:
  surface: '#0c1322'
  surface-dim: '#0c1322'
  surface-bright: '#323949'
  surface-container-lowest: '#070e1d'
  surface-container-low: '#141b2b'
  surface-container: '#191f2f'
  surface-container-high: '#232a3a'
  surface-container-highest: '#2e3545'
  on-surface: '#dce2f7'
  on-surface-variant: '#c2c6d6'
  inverse-surface: '#dce2f7'
  inverse-on-surface: '#293040'
  outline: '#8c909f'
  outline-variant: '#424754'
  surface-tint: '#adc6ff'
  primary: '#adc6ff'
  on-primary: '#002e6a'
  primary-container: '#4d8eff'
  on-primary-container: '#00285d'
  inverse-primary: '#005ac2'
  secondary: '#ffb4a3'
  on-secondary: '#630f00'
  secondary-container: '#a92100'
  on-secondary-container: '#ffbeaf'
  tertiary: '#4edea3'
  on-tertiary: '#003824'
  tertiary-container: '#00a572'
  on-tertiary-container: '#00311f'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#ffdad2'
  secondary-fixed-dim: '#ffb4a3'
  on-secondary-fixed: '#3d0600'
  on-secondary-fixed-variant: '#8b1a00'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#0c1322'
  on-background: '#dce2f7'
  surface-variant: '#2e3545'
typography:
  headline-xl:
    fontFamily: Space Grotesk
    fontSize: 3.5rem
    fontWeight: '700'
    lineHeight: 4rem
    letterSpacing: -0.03em
  headline-xl-mobile:
    fontFamily: Space Grotesk
    fontSize: 2.25rem
    fontWeight: '700'
    lineHeight: 2.75rem
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 2.5rem
    fontWeight: '600'
    lineHeight: 3rem
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 1.75rem
    fontWeight: '600'
    lineHeight: 2.25rem
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: 2rem
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: 1.75rem
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.125rem
    fontWeight: '400'
    lineHeight: 1.75rem
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1rem
    fontWeight: '400'
    lineHeight: 1.5rem
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.875rem
    fontWeight: '400'
    lineHeight: 1.25rem
  label-lg:
    fontFamily: Space Grotesk
    fontSize: 0.875rem
    fontWeight: '600'
    lineHeight: 1.25rem
    letterSpacing: 0.05em
  label-md:
    fontFamily: Space Grotesk
    fontSize: 0.75rem
    fontWeight: '600'
    lineHeight: 1rem
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Space Grotesk
    fontSize: 0.625rem
    fontWeight: '700'
    lineHeight: 0.875rem
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system targets music festival attendees, live stadium spectators, and cultural event-goers navigating fast-paced booking flows. The visual aesthetic fuses sleek cyberpunk grit with refined, high-end entertainment glassmorphism. It mimics the sensory environment of modern live events: deep arena silhouettes, saturated stage washes, crisp navigational overlays, and high-energy neon indicators.

The emotional signature is electric, dependable, and immersive. High contrast text balances visual spectacle with utility, ensuring ticket checkout, seat selection, and digital pass verification are instantaneous under low-light or outdoor festival conditions.

## Colors

The palette employs deep obsidian and midnight slate as structural anchors, allowing vivid luminescent accents to command interaction hierarchies.

- **Primary (`#3B82F6`):** Vibrant Electric Blue. Used for main transactional drivers, focus rings, confirmed statuses, and interactive highlights.
- **Secondary (`#FF5E3A`):** Vivid Coral Neon Orange. Used for urgent purchase states, "Selling Fast" badges, VIP markers, and high-impact CTA pulses.
- **Tertiary (`#10B981`):** Kinetic Mint. Reserved for confirmed admissions, valid barcodes, and instant tier verifications.
- **Canvas & Surface Tier:**
  - Base Background: Deep Obsidian `#0B0F19`
  - Elevated Underlays & App Bars: Deep Slate `#111827`
  - Interactive Container Surfaces: Muted Slate `#1F2937`
  - Elevated Cards & Popovers: Slate Midnight `#182234`
  - Structural Ghost Borders & Dividers: Dark Neutral Border `#374151`
- **Text & Feedback Hierarchy:**
  - High-Contrast Primary Text: Pure White `#FFFFFF`
  - Secondary & Metadata Text: Cool Gray `#9CA3AF`
  - Subtle Muted Text: Slate Slate `#6B7280`

## Typography

The typographic hierarchy couples technical display authority with rapid reading comprehension. 

- **Display & Headings (Space Grotesk):** Provides structured geometric angles, echoing backstage festival passes, stadium section layouts, and digital timers. All headings utilize tight negative letter tracking to maintain compactness.
- **Body & Information Flow (Plus Jakarta Sans):** Handles event logistics, venue disclaimers, and seating metadata. Balanced x-height guarantees legibility against dark slate surfaces.
- **Labels & Micro-Indicators (Space Grotesk):** Always rendered uppercase with intentional positive tracking (`0.05em` to `0.1em`) to mimic live audio rigging labels, seat numbers, and admission tiers.

## Layout & Spacing

This design system uses a strict 12-column responsive fluid grid anchored by a desktop maximum width of `1280px`. 

- **Desktop (1024px+):** 12 columns with `1.5rem` gutters and `2rem` page margins. Used for multi-stage festival split-views and side-by-side venue seating selectors.
- **Tablet (768px - 1023px):** 8 columns with `1.25rem` gutters and `1.5rem` outer margins. Seating charts float above a sticky checkout shelf.
- **Mobile (Below 768px):** 4 columns with `1rem` gutters and `1rem` outer canvas padding. Ticketing flows collapse into single-column vertical stacks with docked primary checkout triggers.

## Elevation & Depth

Visual depth is achieved through layered dark opacity, frosted glass filtration, and colored ambient backglows rather than black drop shadows.

- **Level 0 (Base Canvas):** Solid Deep Obsidian `#0B0F19`. Non-interactive backdrop.
- **Level 1 (Structural Sections & Sidebars):** `#111827` at `100%` opacity or `#111827` at `80%` opacity with a `16px` backdrop-blur when floating over event media. Outlined with a `1px` solid `#374151` border.
- **Level 2 (Cards & Modules):** Card surface `#182234` paired with an inner top highlight border (`rgba(255, 255, 255, 0.06)`). Shadow: `0 8px 24px rgba(0, 0, 0, 0.45)`.
- **Level 3 (Modals, Ticket Drawers, & Seating Overlays):** `#1F2937` with `24px` backdrop-filter blur. Border: `1px` solid `rgba(59, 130, 246, 0.25)`. Shadow: `0 16px 40px rgba(0, 0, 0, 0.7)`.
- **Luminescent Accents:** Key interaction anchors leverage colored glow casts:
  - Electric Focus: `0 0 20px rgba(59, 130, 246, 0.35)`
  - Coral Call-to-Action: `0 0 24px rgba(255, 94, 58, 0.4)`

## Shapes

The interface balances sharp digital precision with tactile comfort. Primary radius sits at `0.5rem` (`8px`) for standard controls, scaling up to `1rem` (`16px`) for primary cards and modular ticket stubs. 

Ticket cards feature deliberate inverse semicircular notches (`16px` diameter cutouts) along dividing perforations, bridging traditional physical concert pass visual cues with sleek modern UI.

## Components

### Buttons
- **Primary Action (Instant Book / Checkout):** Background `#3B82F6` grading subtly into `#2563EB`. Text `#FFFFFF`. Radius `8px`. Padding `12px 24px`. Subtle `0 0 16px rgba(59, 130, 246, 0.4)` glow on hover.
- **Secondary Alert (Urgent/VIP Tier):** Background `#FF5E3A`. Text `#FFFFFF`. Space Grotesk `label-lg` styling. Subtle hover expansion and coral glow.
- **Ghost/Outline:** Background `transparent`, `1px` solid `#374151`. Text `#9CA3AF`. Hover shifts background to `rgba(255, 255, 255, 0.04)` and border to `#3B82F6`.

### Cards & Ticket Modules
- Built on `#182234` with a `1px` border of `#374151`.
- Active concert cards incorporate a top edge gradient border illuminated by `#3B82F6` fading to transparent.
- Internal ticket tears utilize a dashed border `#374151` flanked by reciprocal negative circular indents on both sides.

### Form Inputs & Selectors
- Background `#111827`, border `1px` solid `#374151`, radius `8px`, typography `body-md` in `#FFFFFF`. Placeholder text `#6B7280`.
- Focus state switches border directly to `#3B82F6` accompanied by a `0 0 0 3px rgba(59, 130, 246, 0.2)` ring.

### Chips & Filter Pills
- Inactive: `#1F2937` surface, text `#9CA3AF`, border `1px` solid `#374151`, radius `100px`.
- Active (Selected Genre / Date): `#3B82F6` text, background `rgba(59, 130, 246, 0.15)`, border `1px` solid `#3B82F6`.

### Interactive Seating Nodes
- Available Seat: Circle node filled with `#1F2937`, border `1px` solid `#374151`.
- Hover Seat: Scale `1.2x`, fill `#3B82F6`, drop-glow `0 0 8px #3B82F6`.
- Selected Seat: Fill `#FF5E3A`, drop-glow `0 0 12px #FF5E3A`, border `1px` solid `#FFFFFF`.
- Sold Out Seat: Fill `#0B0F19`, border `1px` solid `rgba(55, 65, 81, 0.4)`.

### Live Countdown & Status Badges
- Floating badge using `backdrop-filter: blur(8px)`, background `rgba(17, 24, 39, 0.8)`.
- Features a blinking indicator dot: `#FF5E3A` for limited availability (<10 tickets left) and `#10B981` for regular sales open.