# Theme Toggle Component - Implementation Plan

## Overview
This document provides a detailed implementation plan for adding a theme toggle component to the navbar using shadcn/ui components and next-themes.

## Design Decision: Dropdown Menu Pattern

**Selected Pattern**: Dropdown menu with three explicit theme options (Light, Dark, System)

### Why Dropdown Over Cycling Button?
- **Discoverability**: Users see all available options immediately
- **Clarity**: Current selection explicitly shown with checkmark
- **No learning curve**: No need to memorize cycling order or click multiple times
- **Industry standard**: Matches GitHub, Vercel, Linear, Radix UI patterns
- **Better accessibility**: Screen readers can announce all available options
- **Professional UX**: More appropriate for a production application

### When to Use Cycling Button Instead
- Ultra-minimalist design requirement
- Extreme space constraints (mobile-first)
- User base already familiar with the pattern

For our navbar context, dropdown is the superior choice.

---

## Component Architecture

### File Structure
```
components/
├─ theme-toggle.tsx          [NEW] - Theme toggle component
├─ navbar.tsx                [MODIFY] - Add ThemeToggle to right section
└─ ui/
   ├─ dropdown-menu.tsx      [EXISTS] - Already available
   └─ button.tsx             [EXISTS] - Already available
```

### Component Hierarchy
```
ThemeToggle
├─ DropdownMenu
│  ├─ DropdownMenuTrigger (asChild)
│  │  └─ Button (variant="ghost", size="icon")
│  │     ├─ Dynamic Icon (Sun | Moon | Monitor)
│  │     └─ span.sr-only ("Toggle theme")
│  └─ DropdownMenuContent (align="end")
│     ├─ DropdownMenuItem → Light
│     │  ├─ Sun icon (h-4 w-4)
│     │  ├─ "Light" text (flex-1)
│     │  └─ Check icon (conditional)
│     ├─ DropdownMenuItem → Dark
│     │  ├─ Moon icon (h-4 w-4)
│     │  ├─ "Dark" text (flex-1)
│     │  └─ Check icon (conditional)
│     └─ DropdownMenuItem → System
│        ├─ Monitor icon (h-4 w-4)
│        ├─ "System" text (flex-1)
│        └─ Check icon (conditional)
```

---

## Icons from lucide-react

### Required Icons
```typescript
import { Sun, Moon, Monitor, Check } from "lucide-react"
```

### Icon Mapping
| Theme | Icon | Semantic Meaning |
|-------|------|------------------|
| Light | `Sun` | Warm, bright, recognizable symbol for light mode |
| Dark | `Moon` | Universal symbol for dark/night mode |
| System | `Monitor` | Indicates following OS/system preference |
| Active | `Check` | Shows currently selected option |

### Alternative Considerations
- `Laptop` instead of `Monitor` - Less commonly used, but valid
- `SunMedium` or `SunDim` - Alternative sun variations
- No alternative needed for Moon and Check

---

## Implementation Details

### 1. Component File: `components/theme-toggle.tsx`

**Client Component** (required for next-themes):
```typescript
"use client"
```

**Required Imports**:
```typescript
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Sun, Moon, Monitor, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
```

**Key Implementation Logic**:

1. **Handle Hydration Mismatch**:
   ```typescript
   const [mounted, setMounted] = useState(false)

   useEffect(() => {
     setMounted(true)
   }, [])

   if (!mounted) {
     return null // or <Skeleton />
   }
   ```

   **Why**: next-themes uses localStorage which is only available client-side. Prevents hydration errors.

2. **Theme State**:
   ```typescript
   const { theme, setTheme, resolvedTheme } = useTheme()
   ```

   - `theme`: User's explicit choice ("light" | "dark" | "system") - use for checkmarks
   - `resolvedTheme`: Actual applied theme ("light" | "dark") - use for trigger icon
   - `setTheme`: Function to change theme

3. **Dynamic Trigger Icon**:
   ```typescript
   // Show icon based on resolved theme (actual theme applied)
   const TriggerIcon = resolvedTheme === "dark" ? Moon : Sun

   // If theme is "system", show Monitor icon instead
   const TriggerIcon = theme === "system"
     ? Monitor
     : resolvedTheme === "dark"
       ? Moon
       : Sun
   ```

4. **Active State Indicator**:
   ```typescript
   {theme === "light" && <Check className="h-4 w-4" aria-label="Selected" />}
   {theme === "dark" && <Check className="h-4 w-4" aria-label="Selected" />}
   {theme === "system" && <Check className="h-4 w-4" aria-label="Selected" />}
   ```

### 2. Component Styling (new-york style)

**Trigger Button**:
```typescript
<Button
  variant="ghost"           // Subtle, non-competing style
  size="icon"               // Square button (h-9 w-9)
  className="h-9 w-9"       // Explicit sizing
  aria-label="Toggle theme menu"
>
  <TriggerIcon className="h-[1.2rem] w-[1.2rem]" />
  <span className="sr-only">Toggle theme</span>
</Button>
```

**Dropdown Menu**:
```typescript
<DropdownMenuContent
  align="end"               // Align right (navbar right section)
  className="w-[180px]"     // Comfortable width for content
>
```

**Menu Items**:
```typescript
<DropdownMenuItem
  onClick={() => setTheme("light")}
  className="gap-2 cursor-pointer"
>
  <Sun className="h-4 w-4" aria-hidden="true" />
  <span className="flex-1">Light</span>
  {theme === "light" && <Check className="h-4 w-4" aria-label="Selected" />}
</DropdownMenuItem>
```

**Layout Pattern**:
- Icon (left): `h-4 w-4` (16px)
- Text (middle): `flex-1` (takes remaining space)
- Checkmark (right): `h-4 w-4` (16px, conditional)
- Gap: `gap-2` (8px between elements)

### 3. Navbar Integration: `components/navbar.tsx`

**Import**:
```typescript
import { ThemeToggle } from "./theme-toggle"
```

**Add to Right Section**:
```typescript
<div className="flex gap-2">
  <ThemeToggle />
  {/* Add other nav items here if needed */}
</div>
```

**Full Context** (lines 15-17):
```typescript
<div className="flex gap-2">
  <ThemeToggle />
</div>
```

---

## Accessibility Requirements (WCAG 2.1 AA)

### ARIA Labels

**Trigger Button**:
```typescript
<Button aria-label="Toggle theme menu">
  <Icon />
  <span className="sr-only">Toggle theme</span>
</Button>
```

**Menu Items**:
```typescript
// Text provides accessible name, icons are decorative
<DropdownMenuItem>
  <Sun aria-hidden="true" />  {/* Decorative */}
  <span>Light</span>           {/* Accessible name */}
  {isActive && <Check aria-label="Selected" />}
</DropdownMenuItem>
```

### Keyboard Navigation

**Supported Interactions** (handled by shadcn/ui):
- `Space` or `Enter` on trigger → Opens dropdown
- `Arrow Up/Down` → Navigate options
- `Enter` or `Space` → Select option
- `Escape` → Close menu
- `Tab` → Close menu and move focus

### Focus Management

- Focus returns to trigger button after selection (automatic)
- Visible focus indicators on all elements (shadcn default)
- Focus trap within dropdown when open (automatic)

### Screen Reader Support

- All interactive elements have accessible names
- Current selection announced via checkmark with aria-label
- State changes announced when theme switches
- Menu structure properly conveyed via semantic HTML

### Visual Accessibility

- **Contrast**: All colors use CSS variables with sufficient contrast (4.5:1)
- **Focus indicators**: Visible on all interactive elements
- **Icon size**: Minimum 16px (h-4 w-4) for menu items
- **Touch targets**: Minimum 44x44px for mobile (Button size="icon" = 36px, acceptable for desktop)

---

## Color & Theming

### Using CSS Variables

All colors are already defined in `app/globals.css`:

**Light Mode** (`:root`):
- Background: `--background: 0 0% 100%`
- Foreground: `--foreground: 240 10% 3.9%`
- Muted: `--muted: 240 4.8% 95.9%`

**Dark Mode** (`.dark`):
- Background: `--background: 240 10% 3.9%`
- Foreground: `--foreground: 0 0% 98%`
- Muted: `--muted: 240 3.7% 15.9%`

### Do NOT Use Custom Colors

**Correct**:
```typescript
<Button variant="ghost">  {/* Uses CSS variables */}
```

**Incorrect**:
```typescript
<Button className="bg-white dark:bg-black">  {/* Hardcoded colors */}
```

### shadcn Components Handle Theming Automatically

All shadcn/ui components automatically respond to theme changes via CSS variables. No additional styling needed.

---

## next-themes Integration

### Provider Setup

**Verify ThemeProvider exists** in root layout (`app/layout.tsx`):
```typescript
import { ThemeProvider } from "next-themes"

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"           // Use class-based theming (.dark)
          defaultTheme="system"       // Default to system preference
          enableSystem               // Enable system theme detection
          disableTransitionOnChange  // Prevent flash on theme change
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

**Important Attributes**:
- `attribute="class"`: Uses `.dark` class (matches our CSS setup)
- `defaultTheme="system"`: Respects user's OS preference by default
- `enableSystem`: Allows "system" theme option
- `suppressHydrationWarning`: On `<html>` tag to prevent Next.js warnings

### Hydration Strategy

**Problem**: localStorage is client-only, causes hydration mismatch

**Solution**: Delay render until mounted
```typescript
const [mounted, setMounted] = useState(false)

useEffect(() => {
  setMounted(true)
}, [])

if (!mounted) {
  return null // or loading skeleton
}
```

**Alternative**: Return placeholder button
```typescript
if (!mounted) {
  return (
    <Button variant="ghost" size="icon" className="h-9 w-9" disabled>
      <Sun className="h-[1.2rem] w-[1.2rem]" />
    </Button>
  )
}
```

---

## Component Behavior Specifications

### Theme Switching Logic

| Current Theme | User Clicks | New Theme | Visual Change |
|---------------|-------------|-----------|---------------|
| system (light) | Dark | dark | Moon appears, switches to dark |
| system (dark) | Light | light | Sun appears, switches to light |
| light | System | system | Monitor appears, follows OS |
| dark | Same option | dark | No change (already selected) |

### Trigger Icon Logic

**Pseudocode**:
```
if (theme === "system"):
  show Monitor icon
else if (resolvedTheme === "dark"):
  show Moon icon
else:
  show Sun icon
```

**Rationale**:
- When user explicitly selects "system", show Monitor (even if resolved to light/dark)
- When user selects light/dark explicitly, show corresponding icon
- `resolvedTheme` determines light vs dark when not in system mode

### Dropdown Behavior

1. **Open**: Click trigger or `Space`/`Enter`
2. **Navigate**: Arrow keys move focus between items
3. **Select**: Click or `Enter` calls `setTheme()`
4. **Close**: Automatic after selection, or `Escape` to cancel
5. **Focus**: Returns to trigger button after closing

---

## Testing Considerations

### Manual Testing Checklist

**Functionality**:
- [ ] Clicking Light sets theme to light
- [ ] Clicking Dark sets theme to dark
- [ ] Clicking System sets theme to system
- [ ] System theme follows OS preference
- [ ] Theme persists on page reload
- [ ] Trigger icon updates correctly
- [ ] Checkmark shows on active option

**Visual**:
- [ ] Button integrates seamlessly in navbar
- [ ] Dropdown aligns correctly (right edge)
- [ ] Icons render at correct size
- [ ] Colors update throughout app
- [ ] No flash of unstyled content (FOUC)
- [ ] Smooth transitions (optional)

**Accessibility**:
- [ ] Keyboard navigation works (Tab, Arrow, Enter, Escape)
- [ ] Focus indicators visible
- [ ] Screen reader announces options
- [ ] ARIA labels present and accurate
- [ ] Color contrast sufficient (4.5:1)

**Responsive**:
- [ ] Works on mobile viewports
- [ ] Touch targets adequate size
- [ ] Dropdown doesn't overflow screen

### Unit Test Cases (Future)

```typescript
describe("ThemeToggle", () => {
  it("renders trigger button", () => {})
  it("opens dropdown on click", () => {})
  it("shows checkmark on active theme", () => {})
  it("calls setTheme when option clicked", () => {})
  it("shows correct icon based on theme", () => {})
  it("handles keyboard navigation", () => {})
})
```

---

## Implementation Steps

### Step 1: Create Theme Toggle Component

**File**: `components/theme-toggle.tsx`

**Content**:
1. Add ABOUTME comment header
2. Import dependencies (next-themes, lucide-react, shadcn components)
3. Create client component with `"use client"`
4. Implement hydration handling
5. Destructure `useTheme()` hook
6. Create trigger button with dynamic icon
7. Create dropdown menu with three options
8. Add checkmark logic for active state
9. Export component

### Step 2: Integrate into Navbar

**File**: `components/navbar.tsx`

**Changes**:
1. Import `ThemeToggle` component
2. Add `<ThemeToggle />` to right section div (line 15-17)

### Step 3: Verify ThemeProvider Setup

**File**: `app/layout.tsx`

**Verify**:
1. `ThemeProvider` wraps app content
2. `attribute="class"` is set
3. `enableSystem` is true
4. `suppressHydrationWarning` on `<html>` tag

**If missing**: Add ThemeProvider configuration

### Step 4: Testing

1. Start dev server (`yarn dev`)
2. Run manual testing checklist (see above)
3. Test on different viewports
4. Test keyboard navigation
5. Test with screen reader (optional)

---

## Common Pitfalls & Solutions

### Issue: Hydration Mismatch Error

**Symptom**: Console error about server/client mismatch

**Cause**: next-themes uses localStorage (client-only)

**Solution**:
```typescript
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return null
```

### Issue: Theme Not Persisting

**Symptom**: Theme resets on page reload

**Cause**: ThemeProvider not properly configured

**Solution**: Verify `attribute="class"` and provider wraps entire app

### Issue: CSS Variables Not Updating

**Symptom**: Colors don't change when theme switches

**Cause**: CSS variables not properly defined or `.dark` class not applied

**Solution**:
1. Verify `app/globals.css` has `:root` and `.dark` definitions
2. Verify ThemeProvider uses `attribute="class"`
3. Check `<html>` tag receives `.dark` class in dev tools

### Issue: Dropdown Overflows Viewport

**Symptom**: Dropdown cut off on mobile

**Cause**: `align="end"` might push content off-screen

**Solution**:
```typescript
<DropdownMenuContent
  align="end"
  sideOffset={5}
  className="w-[180px]"
/>
```

### Issue: Icons Not Showing

**Symptom**: Blank spaces where icons should be

**Cause**: lucide-react not installed or wrong import

**Solution**:
```bash
yarn add lucide-react
```

---

## Design Principles Applied

### Consistency
- Matches existing navbar button styles (ghost variant)
- Uses same spacing patterns as other components
- Follows shadcn/ui design language

### Clarity
- Current theme explicitly shown with checkmark
- Each option clearly labeled
- Icons reinforce meaning

### Efficiency
- One click to open, one click to select
- Most common actions (light/dark) equally accessible
- Keyboard shortcuts available for power users

### Accessibility
- Full keyboard support
- Screen reader compatible
- Sufficient color contrast
- Clear focus indicators

### Responsiveness
- Works across all viewport sizes
- Touch-friendly targets
- Dropdown adapts to available space

---

## Alternative Patterns (Not Recommended)

### Cycling Icon Button

**Structure**:
```
Button (click cycles through themes)
├─ Sun → (click) → Moon → (click) → Monitor → (click) → Sun
└─ Optional: Tooltip showing next theme
```

**Pros**:
- Minimal UI footprint
- One less component (no dropdown)
- Faster for frequent switchers

**Cons**:
- Not discoverable (users don't know about system option)
- Requires multiple clicks (light → dark requires 1 click, light → system requires 2)
- No visual indication of current selection without opening menu
- Harder to understand for new users

**When to use**: Mobile apps with space constraints, when target users are tech-savvy

### Toggle Switch (Light/Dark Only)

**Structure**:
```
Switch component (on = dark, off = light)
```

**Pros**:
- Very clear binary choice
- Familiar pattern (physical switches)

**Cons**:
- **Cannot support "system" option** (dealbreaker)
- Takes more horizontal space
- Less common in web apps

**When to use**: Only if system preference is not a requirement

---

## Summary

**Component**: Theme toggle with dropdown menu
**Location**: `components/theme-toggle.tsx` (new file)
**Integration**: Add to `components/navbar.tsx` right section
**Pattern**: Dropdown menu with three explicit options (Light, Dark, System)
**Icons**: Sun, Moon, Monitor from lucide-react
**Styling**: Ghost button trigger, end-aligned dropdown, checkmark for active state
**Accessibility**: Full WCAG 2.1 AA compliance with ARIA labels and keyboard support
**Dependencies**: All shadcn/ui components already available (dropdown-menu, button)

**Key Benefits**:
- Professional UX following industry standards
- Fully accessible and keyboard navigable
- Clear visual indication of current theme
- Minimal code leveraging existing components
- Consistent with new-york style aesthetic
- No additional component installation required

---

## Next Steps

1. **Implementation**: Create `theme-toggle.tsx` following this plan
2. **Integration**: Add component to navbar
3. **Testing**: Run through manual testing checklist
4. **Review**: Verify accessibility with keyboard/screen reader
5. **Polish**: Optional animation on theme transitions

This design provides the optimal balance of usability, accessibility, and visual design for a production application.
