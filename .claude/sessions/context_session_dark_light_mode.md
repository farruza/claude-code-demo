# Session Context: Dark/Light Mode Implementation

## Feature Name
Dark/Light Mode Toggle

## User Request
Implement dark/light mode in the app

## Status
✅ Planning Complete - Ready for Implementation

## Session Log
- 2025-11-11: Session initiated
- 2025-11-11: Sub-agents consultation completed
  - shadcn-ui-architect: Design research and component pattern recommendations
  - frontend-developer: ThemeProvider setup and integration guidance
  - frontend-test-engineer: Comprehensive testing strategy (60-70 tests)
- 2025-11-11: User decisions captured
  - Install dropdown-menu component from shadcn/ui
  - Create separate providers.tsx file for ThemeProvider
  - Use defaultTheme="system" to respect OS preference
  - Implement full test suite (85-90% coverage)
  - Place toggle in Navbar right section

## Plan (FINAL)

### Phase 1: Dependencies Installation

**Step 1.1: Install dropdown-menu component**
```bash
npx shadcn-ui@latest add dropdown-menu
```
- Required for theme selection UI
- Provides accessible dropdown with keyboard navigation
- Already styled to match new-york theme

### Phase 2: Infrastructure Setup

**Step 2.1: Create ThemeProvider wrapper**

File: `app/providers.tsx` (NEW)
- Client component ("use client")
- Wraps children with next-themes ThemeProvider
- Configuration:
  - `attribute="class"` - Uses .dark class (matches Tailwind config)
  - `defaultTheme="system"` - Respects OS preference
  - `enableSystem={true}` - Allows system theme detection
  - `disableTransitionOnChange` - Prevents flash during theme switch

**Step 2.2: Integrate Providers in root layout**

File: `app/layout.tsx` (MODIFY)
- Import Providers component
- Add `suppressHydrationWarning` to <html> tag
- Remove hardcoded "dark" class from body
- Wrap children with Providers component

Changes:
```typescript
// Before:
<body className={cn(GeistSans.className, "antialiased dark")}>

// After:
<html lang="en" suppressHydrationWarning>
  <body className={cn(GeistSans.className, "antialiased")}>
    <Providers>{children}</Providers>
  </body>
</html>
```

### Phase 3: UI Components

**Step 3.1: Create ThemeToggle component**

File: `components/theme-toggle.tsx` (NEW)
- Client component with hydration handling
- Dropdown menu with 3 options: Light, Dark, System
- Dynamic trigger icon based on current theme
- Checkmark on active option
- Full ARIA labels and keyboard support

**Component Architecture:**
```
ThemeToggle
├─ DropdownMenu
│  ├─ DropdownMenuTrigger → Button (ghost, icon size)
│  │  └─ Dynamic Icon (Sun | Moon | Monitor)
│  └─ DropdownMenuContent (align="end")
│     ├─ Light option (Sun + text + Check)
│     ├─ Dark option (Moon + text + Check)
│     └─ System option (Monitor + text + Check)
```

**Icons:** Sun, Moon, Monitor, Check (from lucide-react)

**Styling:**
- Button: variant="ghost", size="icon", h-9 w-9
- Dropdown: align="end", w-[180px]
- Items: gap-2, cursor-pointer

**Step 3.2: Integrate into Navbar**

File: `components/navbar.tsx` (MODIFY)
- Import ThemeToggle component
- Add to right section div (line 15-17)

### Phase 4: Testing

**Testing Configuration Setup:**

1. Create `vitest.config.frontend.ts` for jsdom environment
2. Create `vitest.setup.frontend.ts` with:
   - @testing-library/jest-dom matchers
   - matchMedia mock
   - localStorage mock
3. Create test utilities in `test-utils/theme-helpers.ts`

**Test Files to Create:**

1. `app/providers/__tests__/ThemeProvider.test.tsx` (14 tests)
   - Initialization and defaults
   - Theme persistence (localStorage)
   - Theme switching
   - System theme detection
   - Attribute application
   - Cleanup

2. `components/__tests__/ThemeToggle.test.tsx` (22+ tests)
   - Rendering and initial state
   - User interactions (click, keyboard)
   - Visual feedback
   - Accessibility (ARIA, focus, screen readers)
   - Dropdown behavior
   - Error handling

3. `app/features/theme/__tests__/theme-integration.test.tsx` (6 tests)
   - Theme across multiple components
   - Persistence across navigation
   - Integration with shadcn components
   - SSR/hydration behavior

4. Edge case tests (16 scenarios)
   - First visit (no stored preference)
   - Invalid stored values
   - System preference changes
   - localStorage quota exceeded
   - Multiple tabs/windows
   - Rapid theme switching
   - Nested providers (anti-pattern)
   - Missing ThemeProvider
   - Reduced motion preference

**Coverage Target:** 85-90%

**Testing Priority:**
1. Phase 1: Critical path (theme switching, localStorage, basic a11y)
2. Phase 2: User experience (system detection, visual states, tooltips)
3. Phase 3: Edge cases (invalid values, rapid switching, SSR)
4. Phase 4: Advanced accessibility (screen readers, keyboard nav)

### Phase 5: Documentation

**Files to Create/Update:**

1. Update `README.md` (if exists) with theme feature
2. Create `.claude/doc/dark_light_mode/implementation_notes.md` with:
   - Implementation decisions
   - Testing results
   - Known issues/limitations
   - Future improvements

## Implementation Details

### Key Technical Decisions

**1. Hydration Strategy**
- Must handle client-side mounting to prevent hydration mismatch
- Return `null` or skeleton before mounted
```typescript
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return null
```

**2. Theme State Management**
- Use `resolvedTheme` for trigger icon (actual applied theme)
- Use `theme` for checkmarks (user's explicit choice)
```typescript
const { theme, setTheme, resolvedTheme } = useTheme()
```

**3. Trigger Icon Logic**
```typescript
const TriggerIcon = theme === "system"
  ? Monitor
  : resolvedTheme === "dark"
    ? Moon
    : Sun
```

**4. CSS Variables**
- All colors already defined in `app/globals.css`
- No custom colors needed
- shadcn components auto-respond to theme changes

### File Structure After Implementation

```
app/
  layout.tsx                              [MODIFIED]
  providers.tsx                           [NEW]
  features/
    theme/
      __tests__/
        theme-integration.test.tsx        [NEW]
components/
  theme-toggle.tsx                        [NEW]
  navbar.tsx                              [MODIFIED]
  __tests__/
    ThemeToggle.test.tsx                  [NEW]
test-utils/
  theme-helpers.ts                        [NEW]
vitest.config.frontend.ts                 [NEW]
vitest.setup.frontend.ts                  [NEW]
.claude/
  doc/
    dark_light_mode/
      shadcn_ui.md                        [EXISTS]
      implementation_notes.md             [NEW]
```

## Testing Strategy (Detailed)

### Test Structure Overview
- **Total Tests:** ~60-70 tests
- **Coverage Target:** 85-90%
- **Test Files:** 3 main suites + edge cases

### Test Priorities
1. **Critical Path** (Must Have)
   - Theme switching functionality
   - localStorage persistence
   - Basic accessibility (ARIA, keyboard)

2. **User Experience** (Should Have)
   - System theme detection
   - Visual state changes
   - Dropdown interactions

3. **Edge Cases** (Nice to Have)
   - Invalid stored values
   - Rapid switching
   - SSR/hydration scenarios

4. **Advanced Accessibility** (Polish)
   - Screen reader announcements
   - Advanced keyboard navigation
   - Reduced motion support

### Mocking Strategy
- Use real `next-themes` implementation
- Mock browser APIs: matchMedia, localStorage
- Create custom `renderWithTheme` helper
- Don't mock shadcn/ui components

### Manual Testing Checklist
- [ ] Theme switching works (light, dark, system)
- [ ] Theme persists on reload
- [ ] Trigger icon updates correctly
- [ ] Checkmark shows on active option
- [ ] Keyboard navigation (Tab, Arrow, Enter, Escape)
- [ ] Screen reader compatibility
- [ ] Responsive behavior (mobile/desktop)
- [ ] No hydration errors in console
- [ ] No flash of unstyled content (FOUC)

## Dependencies

### To Install
- `dropdown-menu` - shadcn/ui component (via CLI)

### Already Available
- `button` - shadcn component ✅
- `lucide-react` - Icon library ✅
- `next-themes` - Theme provider ✅
- `@testing-library/react` - Testing ✅
- `vitest` - Test runner ✅

### CSS Variables
- `:root` (light mode) - defined in `app/globals.css` ✅
- `.dark` (dark mode) - defined in `app/globals.css` ✅

## Notes

### Critical Implementation Points
1. **Must use "use client" directive** - ThemeToggle and Providers use client-side hooks
2. **Handle hydration** - Prevent mismatch with mounted state check
3. **Use resolvedTheme for trigger icon** - Shows actual applied theme
4. **Use theme for checkmarks** - Shows user's explicit choice
5. **No custom colors** - All styling via CSS variables
6. **suppressHydrationWarning required** - Add to <html> tag in root layout
7. **Remove hardcoded "dark" class** - Currently in body, prevents theme switching

### Architecture Decisions
- **Dropdown menu pattern**: Best UX for 3-option choice
- **Separate providers.tsx**: Clean separation of concerns
- **System as default**: Respects user OS preference
- **Full test coverage**: 85-90% to match project standards
- **Feature-based testing**: Tests organized by feature, not by file type

### User Decisions Captured
✅ Install dropdown-menu from shadcn/ui
✅ Create separate providers.tsx file
✅ Use defaultTheme="system"
✅ Implement full test suite (60-70 tests)
✅ Place toggle in Navbar right section

### Documentation References
- **Design Details**: `.claude/doc/dark_light_mode/shadcn_ui.md`
  - Complete component architecture
  - Accessibility requirements (WCAG 2.1 AA)
  - Styling specifications (new-york style)
  - Common pitfalls and solutions

- **Testing Strategy**: Sub-agent report (frontend-test-engineer)
  - 60-70 test cases defined
  - Mocking strategy detailed
  - Edge cases identified
  - Coverage targets specified

### Common Pitfalls to Avoid
1. **Hydration mismatch** - Use mounted state check
2. **Theme not persisting** - Verify ThemeProvider config
3. **CSS variables not updating** - Check .dark class application
4. **Dropdown overflow** - Use align="end" and sideOffset
5. **Missing ARIA labels** - Required for accessibility
6. **Forgetting suppressHydrationWarning** - Causes Next.js warnings

## Implementation Checklist

### Phase 1: Dependencies ⏳
- [ ] Run `npx shadcn-ui@latest add dropdown-menu`
- [ ] Verify dropdown-menu components installed

### Phase 2: Infrastructure ⏳
- [ ] Create `app/providers.tsx` with ThemeProvider
- [ ] Modify `app/layout.tsx`:
  - [ ] Add suppressHydrationWarning to <html>
  - [ ] Remove "dark" from body className
  - [ ] Import and wrap with Providers
- [ ] Verify no hydration errors in console

### Phase 3: UI Components ⏳
- [ ] Create `components/theme-toggle.tsx`
  - [ ] Add ABOUTME comment
  - [ ] Implement hydration handling
  - [ ] Add dropdown with 3 options
  - [ ] Add dynamic trigger icon
  - [ ] Add checkmark indicators
  - [ ] Add ARIA labels
- [ ] Modify `components/navbar.tsx`
  - [ ] Import ThemeToggle
  - [ ] Add to right section

### Phase 4: Testing ⏳
- [ ] Create vitest.config.frontend.ts
- [ ] Create vitest.setup.frontend.ts
- [ ] Create test-utils/theme-helpers.ts
- [ ] Create ThemeProvider tests (14 tests)
- [ ] Create ThemeToggle tests (22+ tests)
- [ ] Create integration tests (6 tests)
- [ ] Create edge case tests (16 scenarios)
- [ ] Verify 85-90% coverage
- [ ] All tests passing with pristine output

### Phase 5: Documentation ⏳
- [ ] Create implementation_notes.md
- [ ] Update README (if applicable)
- [ ] Document any deviations from plan
- [ ] Note any issues encountered

### Phase 6: Manual Testing ⏳
- [ ] Run through manual testing checklist (9 items)
- [ ] Test on different browsers
- [ ] Test on mobile viewport
- [ ] Verify accessibility with keyboard
- [ ] Check for console errors/warnings

## Next Steps

**FOR IMPLEMENTATION:**
1. Read `.claude/doc/dark_light_mode/shadcn_ui.md` thoroughly
2. Follow Implementation Checklist phases 1-6
3. Update this context file with implementation results
4. Create implementation_notes.md with findings

**FOR PLAN REVIEW:**
✅ Plan is complete and ready for implementation
✅ All user decisions captured
✅ All technical details specified
✅ Testing strategy defined
✅ Documentation structure outlined

---

## Summary

**Feature:** Dark/Light/System theme toggle
**Pattern:** Dropdown menu with 3 explicit options
**Files to Create:** 10 new files
**Files to Modify:** 2 files
**Total Tests:** ~60-70 tests (85-90% coverage)
**Dependencies to Install:** 1 (dropdown-menu)
**Estimated Effort:** 4-6 hours (including comprehensive testing)

**Key Benefits:**
- ✅ Professional UX (industry standard pattern)
- ✅ Fully accessible (WCAG 2.1 AA)
- ✅ System preference support
- ✅ Persistent across sessions
- ✅ No flash of unstyled content
- ✅ Comprehensive test coverage
- ✅ Clean hexagonal architecture compliance
