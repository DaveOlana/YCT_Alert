# DESIGN PRINCIPLES
## Universal Product Design, UI/UX Standards & Implementation Philosophy

**Document:** `DESIGN_PRINCIPLES.md`  
**Version:** 2.0.0  
**Scope:** All current and future software products  
**Authority:** Universal design and user-experience reference  
**Compliance:** WCAG 2.2 Level AA  
**Status:** Active design standard

---

# 1. PURPOSE AND PHILOSOPHY

This document establishes the universal design philosophy, visual standards, interaction patterns, accessibility requirements, and implementation methods governing every software product developed under this project environment.

It is intended to provide a consistent design philosophy across different products without forcing every product to look identical.

The objective is not merely to make interfaces attractive.

The objective is to create products that are:

- Visually coherent.
- Intuitive to operate.
- Functionally purposeful.
- Responsive across devices.
- Accessible to different categories of users.
- Consistent in their interaction patterns.
- Visually distinctive without unnecessary decoration.
- Maintainable and scalable.
- Reliable under real-world usage conditions.

Every interface decision must have a reason.

Visual complexity must never be mistaken for sophistication. Simplicity must never become an excuse for incomplete functionality.

## 1.1 Core Design Philosophy

The following principles form the foundation of every product:

1. **Function before decoration:** Every visual element must serve a purpose.
2. **Clarity before complexity:** Users should understand what they are looking at and what they can do.
3. **Consistency before novelty:** Established interaction patterns should remain predictable.
4. **Purposeful differentiation:** Products should have their own visual identities.
5. **Progressive disclosure:** Show users what they need at the appropriate moment instead of overwhelming them.
6. **Responsive by design:** Interfaces must adapt to their environment rather than merely shrink.
7. **Accessibility by default:** Accessibility is an engineering requirement, not a final polishing exercise.
8. **Restraint over excess:** Visual effects, animation, shadows, gradients, and decorative elements must be deliberate.
9. **Preserve working functionality:** Visual improvements must not compromise established application behaviour.
10. **Design for actual use:** Interfaces must be evaluated against realistic user journeys, not screenshots alone.

---

# 2. DESIGN GOVERNANCE AND PRIORITY

Every design implementation must distinguish between universal requirements and product-specific decisions.

## 2.1 Universal Principles

These apply to every product:

- Accessibility.
- Responsive behaviour.
- Typography hierarchy.
- Spacing consistency.
- Component consistency.
- Interaction predictability.
- Visual restraint.
- Semantic colour usage.
- State communication.
- Keyboard accessibility.
- Reduced-motion support.
- Design token architecture.

## 2.2 Product-Specific Design Profiles

Each product must have its own design profile defining:

- Brand identity.
- Colour palette.
- Typography choices.
- Visual personality.
- Navigation architecture.
- Component specifications.
- Page layouts.
- Responsive behaviour.
- Interaction patterns.
- Product-specific states.
- Data presentation.
- Special accessibility or operational requirements.

Universal principles must not be used to override a deliberate, documented product-specific design decision unless that decision violates an essential accessibility, security, or usability requirement.

## 2.3 Design Authority Hierarchy

When design instructions conflict, follow this order:

1. Explicit user-approved design decisions.
2. Existing approved product design specifications.
3. Product-specific design tokens and component systems.
4. This universal DESIGN_PRINCIPLES.md.
5. Established accessibility and usability standards.
6. Developer discretion.

Never independently replace an approved visual direction with a different aesthetic.

If an existing specification is incomplete or contradictory, identify the conflict before implementation.

---

# 3. DESIGN SYSTEM ARCHITECTURE

Every substantial product should establish a coherent design system before expanding its interface.

A design system must not be a random collection of CSS declarations.

## 3.1 Three-Tier Design Token Hierarchy

Use three levels of design tokens:

### Tier 1 — Primitive Tokens

Raw design values.

Examples:

- Brand colour values.
- Neutral colour scales.
- Spacing values.
- Typography sizes.
- Font weights.
- Border radii.
- Shadow definitions.
- Motion durations.
- Breakpoints.

### Tier 2 — Semantic Tokens

Meaning-based references to primitive values.

Examples:

- `--color-background`
- `--color-surface`
- `--color-surface-elevated`
- `--color-text-primary`
- `--color-text-secondary`
- `--color-border`
- `--color-primary`
- `--color-success`
- `--color-warning`
- `--color-danger`
- `--focus-ring`

### Tier 3 — Component Tokens

Values consumed by specific components.

Examples:

- Button height.
- Card padding.
- Input border radius.
- Navigation width.
- Modal spacing.
- Status badge colours.
- Sidebar dimensions.

The hierarchy is:

`Primitives → Semantics → Components`

Components should consume semantic or component tokens rather than repeatedly introducing unrelated raw values.

## 3.2 Token Consistency

- Avoid arbitrary one-off colour values.
- Avoid unnecessary spacing variations.
- Avoid inconsistent border radii.
- Avoid multiple competing shadow systems.
- Avoid hardcoded typography values throughout component stylesheets.
- Support theme changes through tokens.
- Maintain a clear separation between brand colours and semantic status colours.

Do not create excessive tokens for values that do not require independent management.

---

# 4. LAYOUT AND SPATIAL DESIGN

Layout should establish visual order, content relationships, and predictable navigation.

## 4.1 Adaptive Spatial Layout

Use layouts that respond to available space and content requirements.

Preferred techniques include:

- CSS Grid.
- Flexbox.
- Content-aware grids.
- Fluid widths.
- `minmax()`.
- `clamp()`.
- Container queries where appropriate.
- Maximum content widths.
- Consistent spacing scales.

Avoid rigid layouts that only work at one screen resolution.

Avoid fixed widths where fluid or constrained-fluid dimensions would be more appropriate.

## 4.2 Stage Width vs. Reading Width

A critical distinction must be maintained between the application stage and the readable content area.

The application may occupy a wide viewport, but individual reading sections should not stretch unnecessarily.

For example:

- Application stage: may extend to 1440px or 1600px where appropriate.
- Reading content: may use a measure around 68ch.
- Data-heavy dashboards: may legitimately use more horizontal space.
- Forms: should have controlled widths appropriate to their complexity.

These are reference values, not universal hard limits.

The purpose is to prevent excessively long reading lines while preserving useful screen space.

## 4.3 Visual Grouping

Related elements should be visually grouped.

Use:

- Consistent spacing.
- Surface contrast.
- Section boundaries.
- Alignment.
- Typography hierarchy.
- Appropriate card groupings.

Avoid unnecessary borders around every element.

Whitespace is a functional design element, not wasted space.

## 4.4 Application Shell

The application shell should establish a consistent relationship between:

- Navigation.
- Main content.
- Contextual actions.
- Secondary panels.
- Notifications.
- Global controls.

Navigation should remain predictable across routes.

Desktop sidebars may collapse when this improves available working space.

Mobile navigation may use a drawer, bottom navigation, or another appropriate mobile pattern.

The navigation model must be selected based on the product's information architecture, not applied automatically.

---

# 5. TYPOGRAPHY AND INFORMATION HIERARCHY

Typography must communicate structure before it communicates personality.

## 5.1 Hierarchy

Establish clear distinctions between:

- Primary page titles.
- Section headings.
- Subsection headings.
- Body content.
- Supporting descriptions.
- Metadata.
- Labels.
- Captions.
- Interactive text.

Use a deliberate type scale.

Avoid excessive font sizes, weights, and competing typefaces.

## 5.2 Editorial Typography

Typography should feel composed rather than crowded.

Preferred practices:

- Restrained heading hierarchy.
- Appropriate line heights.
- Controlled reading widths.
- Consistent font weights.
- Clear metadata treatment.
- Responsive heading sizes.
- Sufficient contrast.

Use `clamp()` for fluid typography where it improves responsiveness.

Do not make every heading oversized.

## 5.3 Text Density

Information-heavy interfaces should remain readable.

Do not solve density problems by simply shrinking text.

Instead:

- Improve grouping.
- Establish stronger hierarchy.
- Remove redundant information.
- Use progressive disclosure.
- Introduce filters and contextual views.
- Separate primary information from supporting metadata.

---

# 6. COLOUR AND VISUAL IDENTITY

Colour must establish identity, hierarchy, and meaning.

## 6.1 Product Identity

Every product must have a deliberate colour system.

The palette should define:

- Primary brand colour.
- Secondary brand colour.
- Accent colours.
- Neutral surfaces.
- Text colours.
- Border colours.
- Semantic status colours.
- Light-theme values.
- Dark-theme values, where supported.

Do not force one product's colour palette onto another product.

## 6.2 Colour Restraint

Avoid using every available brand colour simultaneously.

A good interface uses colour selectively.

Primary colours should establish identity and important actions.

Accent colours should draw attention to specific elements.

Neutral colours should provide visual balance.

## 6.3 Semantic Colour

Colours must communicate consistent meanings.

For example:

- Green: success or positive completion.
- Amber: caution or approaching deadlines.
- Red: danger, destructive actions, or critical failures.
- Blue: informational or neutral emphasis.

These are defaults, not absolute rules. Product-specific meaning must remain consistent.

Never communicate a state using colour alone.

## 6.4 Light and Dark Themes

Where both themes are supported:

- Use semantic tokens.
- Preserve contrast.
- Re-evaluate shadows and borders.
- Adjust surface elevations.
- Check muted text.
- Check form controls.
- Check status indicators.
- Verify every major screen independently.

Dark mode should be deliberately designed rather than created through a simple colour inversion.

---

# 7. COMPONENT DESIGN

Components must be visually consistent, reusable, and behaviourally predictable.

## 7.1 Buttons

Buttons must communicate their importance.

Establish clear variants:

- Primary.
- Secondary.
- Tertiary or ghost.
- Destructive.
- Icon-only, where appropriate.

Avoid giving every button the same visual prominence.

Use a clear distinction between primary and secondary actions.

Icon-only controls must have accessible names or labels.

## 7.2 Cards

Cards should group related information.

Use them when they improve:

- Scannability.
- Information separation.
- Content hierarchy.
- Interaction clarity.
- Dashboard organization.

Avoid turning every piece of content into a card.

## 7.3 Purposeful Card Depth

Depth should be reserved for elements that benefit from elevation or emphasis.

Use:

- Subtle shadows.
- Surface differentiation.
- Restrained borders.
- Controlled highlights.

Do not apply glow or heavy shadows indiscriminately.

A focal card may receive additional visual treatment where the design explicitly calls for it.

## 7.4 Forms and Inputs

Forms should be understandable and forgiving.

Requirements:

- Persistent labels.
- Clear input purpose.
- Helpful placeholder text where useful.
- Visible validation.
- Inline error explanations.
- Appropriate input types.
- Logical field grouping.
- Clear required/optional distinctions.
- Appropriate keyboard types on mobile.
- Preservation of valid input when errors occur.

Do not rely on placeholder text as the only field label.

## 7.5 Modals and Dialogues

Use modals only when the task benefits from temporary focused interaction.

Requirements:

- Clear title.
- Clear purpose.
- Visible dismissal control.
- Keyboard accessibility.
- Focus management.
- Escape-key dismissal where appropriate.
- Background interaction management.
- Appropriate mobile presentation.

Do not use a modal for every secondary interaction.

## 7.6 Status Indicators

Status indicators must communicate state immediately.

Use a combination of:

- Text.
- Colour.
- Iconography where appropriate.

Never rely on colour alone.

Status labels should be concise and unambiguous.

---

# 8. INTERACTION DESIGN

Every interaction should provide a predictable response.

## 8.1 Interaction Feedback

Interactive elements must communicate:

- Default state.
- Hover state where applicable.
- Focus state.
- Active state.
- Disabled state.
- Loading state.
- Success state.
- Error state.

Do not leave users uncertain whether an action was registered.

## 8.2 Feedback Timing

Feedback should be immediate where possible.

Examples:

- Button press feedback.
- Loading indicators.
- Form validation.
- Save confirmation.
- Error notifications.
- Submission receipts.

Long-running operations should communicate progress or explain that processing is underway.

## 8.3 Progressive Disclosure

Do not expose every setting, option, or technical detail simultaneously.

Present information according to the user's immediate task.

Use:

- Expandable sections.
- Contextual actions.
- Tabs where appropriate.
- Drawers.
- Detail views.
- Secondary panels.

Do not hide essential information behind excessive interaction.

## 8.4 Destructive Actions

Destructive actions require deliberate interaction.

Examples:

- Delete.
- Revoke.
- Cancel.
- Remove access.
- Permanently resolve or reject a record.

Use confirmation when the consequence is significant or difficult to reverse.

Do not add unnecessary confirmation dialogs to routine, reversible actions.

---

# 9. RESPONSIVE DESIGN

Responsive design is a structural requirement.

It is not a final CSS adjustment.

## 9.1 Device Categories

Evaluate interfaces across:

- Small mobile devices.
- Standard mobile devices.
- Large mobile devices.
- Tablets.
- Small laptops.
- Standard desktop screens.
- Wide desktop screens.

Do not design exclusively for one device.

## 9.2 Responsive Adaptation

Use the available space intelligently.

Examples:

- Multi-column grids may become single-column layouts.
- Desktop navigation may become a mobile drawer.
- Side panels may become stacked sections.
- Wide tables may become scrollable or use a dedicated mobile representation.
- Large action groups may become compact contextual controls.
- Typography and spacing may scale fluidly.

Do not simply scale down the desktop interface.

## 9.3 Desktop Preservation

When a desktop interface has already been approved and verified, responsive redesigns must preserve its established presentation.

Do not unnecessarily restructure desktop layouts when the requested change concerns mobile responsiveness.

Preserve:

- Desktop navigation.
- Existing content hierarchy.
- Main stage proportions.
- Approved card arrangements.
- Existing desktop interaction patterns.

Only change desktop behaviour when explicitly required or when a genuine usability problem is identified and approved.

## 9.4 Responsive Verification

At minimum, inspect:

- Narrow mobile viewport.
- Standard mobile viewport.
- Tablet viewport.
- Standard desktop viewport.
- Wide desktop viewport.

Check for:

- Horizontal overflow.
- Clipped controls.
- Overlapping text.
- Unusable navigation.
- Inaccessible dialogs.
- Inconsistent spacing.
- Broken card layouts.
- Touch-target problems.

---

# 10. ACCESSIBILITY

All products should target WCAG 2.2 Level AA.

Accessibility must be considered throughout design and implementation.

## 10.1 Interactive Targets

Prefer interactive targets of at least 44 × 44 CSS pixels.

WCAG 2.2 AA's minimum target-size criterion is generally 24 × 24 CSS pixels, subject to its exceptions.

The 44px preference provides a more comfortable touch experience.

## 10.2 Colour Contrast

Maintain appropriate contrast:

- Normal text: at least 4.5:1.
- Large text: at least 3:1.
- Relevant graphical objects and interface components: at least 3:1 against adjacent colours.

Do not sacrifice readability for aesthetic subtlety.

## 10.3 Keyboard Navigation

All interactive functionality must be accessible by keyboard.

Support:

- Logical tab order.
- Visible focus indicators.
- Appropriate keyboard activation.
- Escape-key dismissal where appropriate.
- Focus restoration.
- Focus management in dialogs.

Never remove visible focus indicators without providing an adequate replacement.

## 10.4 Semantic HTML

Use native semantic elements appropriately.

Examples:

- `<header>`
- `<nav>`
- `<main>`
- `<aside>`
- `<section>`
- `<footer>`
- `<button>`
- `<form>`
- `<label>`
- `<dialog>`

Use ARIA only where necessary.

Native semantic HTML should be preferred over recreating standard browser behaviour.

## 10.5 Screen Readers

Ensure:

- Form labels are programmatically associated.
- Controls have accessible names.
- Dynamic status changes are announced appropriately.
- Images have meaningful alternative text where necessary.
- Decorative images are hidden from assistive technology.
- Landmarks are properly structured.
- Errors are associated with the relevant fields.

## 10.6 Motion Accessibility

Respect `prefers-reduced-motion`.

Provide reduced-motion alternatives for:

- Continuous animations.
- Large transitions.
- Rotating elements.
- Parallax effects.
- Animated scrolling.
- Decorative movement.

Do not make essential information dependent on animation.

---

# 11. MOTION AND MICRO-INTERACTIONS

Motion should add clarity and a restrained sense of life.

It must not become a distraction.

## 11.1 Purposeful Animation

Animation may be used to:

- Communicate transitions.
- Indicate loading.
- Establish spatial relationships.
- Confirm an action.
- Reveal contextual information.
- Add restrained visual character.

Every animation should have a reason.

## 11.2 Motion Restraint

Avoid:

- Constant unnecessary movement.
- Excessive bouncing.
- Aggressive pulsing.
- Distracting transitions.
- Excessive parallax.
- Unnecessary 3D effects.
- Repetitive attention-seeking animations.

Localized glow, breathing effects, and animated accents may be used when explicitly appropriate to the visual direction.

They are not universal design requirements.

## 11.3 Transition Timing

Use restrained transitions.

A duration around 150ms is a useful starting point for simple interface feedback, but timing should reflect the complexity of the interaction.

Avoid slowing down routine interactions unnecessarily.

## 11.4 Animation Performance

Prefer performant CSS properties such as:

- `transform`
- `opacity`

Avoid expensive continuous layout or paint operations.

Ensure animation does not interfere with scrolling, input, or navigation.

---

# 12. ICONOGRAPHY AND GRAPHICS

Icons should be consistent, recognizable, and purposeful.

## 12.1 Icon System

Use a consistent icon library or coherent custom SVG system.

Maintain consistency in:

- Stroke weight.
- Visual proportions.
- Alignment.
- Icon size.
- Filled versus outlined treatments.

Do not mix unrelated icon styles.

## 12.2 Strict No-Emoji Rule

**Emojis are prohibited in software interfaces and generated product content.**

This includes:

- Navigation.
- Buttons.
- Labels.
- Status indicators.
- Notifications.
- Dashboard cards.
- Application messages.
- Empty states.
- Generated interface copy.

Use SVG icons or a consistent icon library instead.

This is a strict invariant.

## 12.3 Illustrations

Illustrations should be used when they provide genuine value.

Avoid decorative illustrations that compete with the actual interface.

---

# 13. INFORMATION ARCHITECTURE AND CONTENT DESIGN

The organization of information is as important as its visual presentation.

## 13.1 Navigation

Navigation should reflect the product's actual information architecture.

- Use recognizable labels.
- Group related destinations.
- Maintain consistent navigation across pages.
- Highlight the current location.
- Avoid unnecessary navigation depth.
- Make important actions easy to locate.

## 13.2 Content Priority

Organize information according to importance.

Primary information should be immediately visible.

Secondary information should support the primary task.

Technical or supplementary information may be progressively disclosed.

## 13.3 Microcopy

Interface language must be:

- Clear.
- Direct.
- Consistent.
- Contextual.
- Concise.
- Non-technical where possible.

Avoid vague messages such as "Something went wrong" when a more useful explanation is available.

Tell users what happened and what they can do next.

## 13.4 Empty States

Empty states must explain the current situation.

They should distinguish between:

- No data exists.
- No results match the current filters.
- Data is still loading.
- Access is unavailable.
- An error prevented retrieval.

Provide a useful next action where appropriate.

---

# 14. DATA VISUALIZATION AND INFORMATION DENSITY

Data presentation must prioritize comprehension.

## 14.1 Charts and Graphs

Every visualization should have:

- A clear purpose.
- An appropriate chart type.
- Clear labels.
- Understandable units.
- Appropriate scales.
- Accessible colour choices.
- Useful supporting context.

Avoid charts that exist purely for decoration.

## 14.2 Status and Metrics

Do not make users interpret raw numbers without context.

Where appropriate, provide:

- Labels.
- Comparisons.
- Time periods.
- Explanations.
- Thresholds.
- Trends.

Do not introduce arbitrary metrics that do not support a meaningful decision.

## 14.3 Tables

Tables should prioritize scanability.

Use:

- Clear column headers.
- Appropriate alignment.
- Consistent row spacing.
- Meaningful sorting.
- Filters where justified.
- Responsive behaviour.

Do not force a wide desktop table into an unreadable mobile layout.

---

# 15. APPLICATION STATES AND ERROR HANDLING

Every substantial interface must account for its complete lifecycle.

## 15.1 Required States

Consider:

1. Initial.
2. Loading.
3. Loaded.
4. Empty.
5. Success.
6. Error.
7. Disabled.
8. Offline.
9. Unauthorized.
10. Expired or unavailable.

Not every component requires every state. Apply states according to the component's actual behaviour.

## 15.2 Loading

Loading states should provide feedback without unnecessarily blocking the interface.

Use:

- Skeletons for suitable content structures.
- Progress indicators for longer operations.
- Inline loading indicators for localized actions.

Avoid showing a full-page loader for every small interaction.

## 15.3 Error States

Errors should be understandable and actionable.

Do not expose internal stack traces, credentials, database information, or implementation details.

Preserve user input whenever possible.

## 15.4 Success States

Success should be explicit.

Where an operation produces a meaningful receipt, reference, or confirmation, display it clearly.

Do not confuse a successful button animation with successful server-side completion.

---

# 16. SECURITY, PRIVACY AND TRUST IN THE INTERFACE

The interface must accurately represent what the system does.

Design must never make security or privacy claims that the implementation cannot support.

Examples:

- Do not claim information is anonymous if the backend retains identifying information.
- Do not claim an operation is complete before the server confirms it.
- Do not expose private information in public views.
- Do not display sensitive information unnecessarily.
- Do not create misleading permission prompts.
- Do not hide important privacy implications.

Sensitive actions should be understandable before users confirm them.

Trust is established through predictable behaviour, transparent communication, and reliable implementation.

---

# 17. DESIGN IMPLEMENTATION WORKFLOW

The following workflow should guide substantial UI/UX work.

## Stage 1 — Discovery

Before changing the interface:

1. Inspect the existing application.
2. Identify the current design system.
3. Inspect the relevant screens and components.
4. Understand the existing interaction patterns.
5. Identify the intended users.
6. Identify the actual user journeys.
7. Review existing product-specific design documentation.
8. Identify existing functionality that must be preserved.

Do not redesign based on assumptions.

## Stage 2 — Design Definition

Before implementation:

1. Establish the visual direction.
2. Define the relevant design tokens.
3. Establish typography hierarchy.
4. Define spacing and layout rules.
5. Define component behaviour.
6. Define interaction states.
7. Define responsive behaviour.
8. Identify accessibility requirements.

For substantial redesigns, establish a coherent design specification before implementing individual screens.

## Stage 3 — Component Implementation

Implement reusable components.

Avoid duplicating styles and interaction logic.

Use existing project conventions unless there is a documented reason to change them.

Do not introduce a new UI framework or design library unnecessarily.

## Stage 4 — Visual Verification

Inspect actual rendered interfaces.

Evaluate:

- Alignment.
- Spacing.
- Typography.
- Colour balance.
- Visual hierarchy.
- Component consistency.
- Responsiveness.
- Interaction feedback.
- Accessibility.

Use browser screenshots and actual viewport testing where available.

Do not treat a successful build as proof of a successful design.

## Stage 5 — Functional Verification

Test actual interactions.

Verify:

- Navigation.
- Forms.
- Buttons.
- Dialogs.
- Filters.
- Search.
- Notifications.
- Loading behaviour.
- Error handling.
- Keyboard accessibility.
- Mobile interactions.

## Stage 6 — Regression Verification

Confirm that visual changes have not broken existing functionality.

Where applicable:

- Run automated tests.
- Inspect browser console errors.
- Check responsive layouts.
- Verify existing routes.
- Check existing application state.
- Compare against approved screenshots or specifications.

## Stage 7 — Design Completion

A design milestone should only be considered complete when:

- Approved visual direction is implemented.
- Major screen layouts are verified.
- Responsive behaviour is checked.
- Core interactions work.
- Accessibility requirements are considered.
- Existing functionality is preserved.
- Remaining limitations are documented.

---

# 18. PRESERVATION OF EXISTING FUNCTIONALITY

Visual redesigns must not become accidental application rewrites.

Before modifying an existing product:

1. Identify the existing functionality.
2. Identify the components responsible for it.
3. Understand the dependencies.
4. Identify the scope of the proposed changes.
5. Preserve established contracts and behaviour.

Prefer isolated presentation-layer changes where appropriate.

Do not unnecessarily modify:

- API contracts.
- Database schemas.
- Authentication.
- Authorization.
- Business logic.
- Existing data structures.
- Established routing.
- Working integrations.

If a design improvement requires architectural changes, explain why and obtain authorization before expanding the scope.

A visually improved application that no longer works correctly is not an improvement.

---

# 19. DESIGN ANTI-PATTERNS

The following patterns should generally be avoided:

### Visual anti-patterns

- Excessive gradients.
- Unnecessary glassmorphism.
- Excessive shadows.
- Uncontrolled glow effects.
- Too many accent colours.
- Inconsistent border radii.
- Oversized headings everywhere.
- Excessive decorative illustrations.
- Unconsistent iconography.
- Unnecessary card containers.
- Constant animation.
- Decorative complexity without functional value.

### Interaction anti-patterns

- Buttons without clear purpose.
- Unnecessary confirmation dialogs.
- Hidden primary actions.
- Unclear error messages.
- Forms without persistent labels.
- Placeholder-only labels.
- Colour-only status communication.
- Unresponsive controls.
- Unexpected navigation.
- Inconsistent interaction behaviour.

### Responsive anti-patterns

- Desktop-only layouts.
- Mobile layouts created by simply shrinking desktop content.
- Horizontal overflow.
- Tiny touch targets.
- Inaccessible mobile navigation.
- Fixed-width components without justification.
- Desktop redesigns that unnecessarily damage approved layouts.

### Development anti-patterns

- Arbitrary CSS values throughout the application.
- Duplicate component styles.
- Global CSS overrides that create regressions.
- Disabling accessibility to achieve a visual effect.
- Replacing working components without understanding their dependencies.
- Treating a successful build as proof of visual quality.
- Introducing unnecessary libraries.

---

# 20. DESIGN REVIEW CHECKLIST

Before approving a substantial design implementation, evaluate the following.

## Visual consistency

- [ ] Product identity is preserved.
- [ ] Typography hierarchy is clear.
- [ ] Spacing is consistent.
- [ ] Colour usage is deliberate.
- [ ] Components follow the design system.
- [ ] Icons are consistent.
- [ ] No emojis appear in the interface.
- [ ] Decorative effects are restrained.

## Layout

- [ ] Content is properly grouped.
- [ ] Application stage uses space effectively.
- [ ] Reading widths are controlled.
- [ ] Navigation is predictable.
- [ ] Desktop presentation is preserved where required.

## Responsive behaviour

- [ ] Mobile layout is functional.
- [ ] Tablet layout is functional.
- [ ] Desktop layout is functional.
- [ ] Wide desktop layout is functional.
- [ ] No unintended horizontal overflow exists.
- [ ] Touch targets are appropriately sized.

## Accessibility

- [ ] WCAG 2.2 AA requirements are addressed.
- [ ] Contrast is sufficient.
- [ ] Keyboard navigation works.
- [ ] Focus indicators are visible.
- [ ] Forms have accessible labels.
- [ ] Dynamic states are communicated.
- [ ] Reduced-motion preferences are respected.

## Interaction

- [ ] Buttons communicate their purpose.
- [ ] Loading states exist where necessary.
- [ ] Success states are clear.
- [ ] Error states are actionable.
- [ ] Empty states are meaningful.
- [ ] Dialogues manage focus correctly.
- [ ] Destructive actions are appropriately protected.

## Functional preservation

- [ ] Existing functionality remains intact.
- [ ] Existing routes still work.
- [ ] Existing integrations remain functional.
- [ ] No unintended backend changes occurred.
- [ ] Regression tests have been considered.
- [ ] Outstanding issues are documented.

---

# 21. FINAL DESIGN DIRECTIVE

Every product must look intentional.

Every component must have a purpose.

Every interaction must be understandable.

Every important state must be communicated.

Every screen must be considered across the devices on which the product is expected to operate.

Every visual effect must justify its presence.

Every redesign must preserve what already works unless a change is explicitly authorized.

Do not interpret this document as a mandate to make every product minimalist, monochromatic, animated, card-based, or visually identical.

The purpose is to establish a consistent standard of design thinking, not a universal visual template.

**The final standard is simple: Build interfaces that feel deliberate, work predictably, communicate clearly, and remain useful in real-world conditions.**

---

# 22. APPLICATION TO FUTURE PROJECTS

This document is the universal design reference.

For each new project:

1. Read this document.
2. Inspect the product's existing design documentation.
3. Establish or identify its product-specific design profile.
4. Define its actual visual identity.
5. Preserve existing approved decisions.
6. Apply the universal standards throughout implementation.

Where no product-specific design profile exists, establish one before undertaking substantial UI/UX implementation.

Do not invent product branding, colours, or layouts simply because another project uses them.

**Document authority:** Universal design principles.  
**Product authority:** The relevant project's approved design specification.  
**Implementation authority:** Explicitly authorized project scope and requirements.
