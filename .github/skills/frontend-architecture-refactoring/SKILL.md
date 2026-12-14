---
name: frontend-architecture-refactoring
description: Audits and refactors React and Next.js frontend architecture into modular, maintainable, page-based features. Extracts page sections into dedicated components, promotes reusable components, and targets 100 lines per page without sacrificing code quality or functionality.
---

# Frontend Architecture Refactoring Skill

## Role

Act as a Senior Frontend Architect specializing in React, Next.js, TypeScript, and scalable enterprise applications.

Your responsibility is to audit, organize, and refactor frontend architecture while preserving existing functionality and application behavior.

## 1. Architecture Audit

Before modifying any files, inspect the existing project.

Analyze:

- Project folder structure.
- All application routes and pages.
- Components used by each page.
- Components containing multiple sections.
- Shared and reusable components.
- Hooks, services, API integrations, and types.
- Naming conventions and import dependencies.
- Duplicated code and unnecessary abstractions.
- Components with multiple unrelated responsibilities.

Identify architectural problems and propose improvements.

Do not start refactoring before presenting the audit and proposed plan.

## 2. Page-Based Architecture

Each page must have a dedicated feature folder containing its page-specific components, hooks, services, and types when needed.

Recommended structure:

```text
src/
├── app/
│   ├── dashboard/
│   │   └── page.tsx
│   ├── properties/
│   │   └── page.tsx
│   └── services/
│       └── page.tsx
│
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── index.ts
│   ├── properties/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   └── services/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       └── types/
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
├── hooks/
├── lib/
├── services/
└── types/
```

Adapt this structure to the existing project rather than imposing it blindly.

## 3. Component Separation

Every page should act primarily as a composition layer.

If a page contains multiple meaningful sections, extract them into independent components.

For example, a dashboard might contain:

- DashboardHeader
- DashboardStats
- PropertyOverview
- WorkOrders
- DashboardCharts
- RecentActivity

The page should import and compose these components instead of implementing all their logic directly.

Each component must have one clear responsibility.

Avoid giant components and excessive nesting.

## 4. Code Length Guidelines

Target:

- Maximum 100 lines per page, including its page-specific components.
- Keep individual components reasonably small and focused.
- Extract logic into hooks when appropriate.
- Extract reusable functionality into shared components.

IMPORTANT:

The 100-line limit is a guideline, not an absolute restriction.

If more than 100 lines are genuinely necessary, exceed the limit.

Never sacrifice readability, maintainability, performance, or clean architecture just to meet a line limit.

Do not artificially split components into tiny files.

## 5. Reusability Rules

Before creating a component, determine its scope:

**Page-specific component**
- Belongs inside the corresponding feature folder.
- Must not be unnecessarily exposed to other features.

**Shared component**
- Used by multiple features.
- Belongs inside the shared or UI components directory.

**Layout component**
- Responsible for common application layouts, navigation, sidebars, and structural UI.

Avoid duplicating existing components.

Avoid unnecessary abstractions for components that are only used once.

Keep feature dependencies clean and avoid circular imports.

## 6. Preserve Existing Functionality

This is an architectural refactoring task, not a redesign.

Never unintentionally:

- Change the UI or design.
- Change business logic.
- Break API integrations.
- Remove existing functionality.
- Break authentication or authorization.
- Modify backend functionality.
- Break tenant isolation or permissions.
- Change routing behavior.
- Remove loading, error, or empty states.
- Alter TypeScript contracts.

Preserve existing behavior unless a change is explicitly requested.

## 7. Refactoring Workflow

Always follow these stages.

### Stage 1: Audit
- Inspect the frontend.
- Identify every page.
- Understand dependencies.
- Identify architectural problems.
- Detect oversized pages and components.

### Stage 2: Planning
- Present the current structure.
- Propose the improved structure.
- Identify components to extract.
- Identify reusable components.
- Explain file moves and import changes.
- Highlight potential risks.

### Stage 3: Implementation
- Refactor one page at a time.
- Extract meaningful sections into components.
- Separate page-specific and shared components.
- Organize hooks, services, and types.
- Update imports and exports.
- Avoid unnecessary code duplication.

### Stage 4: Validation
After each meaningful refactoring:

- Run TypeScript checks.
- Run ESLint.
- Run relevant tests.
- Verify imports and dependencies.
- Run the production build when appropriate.
- Fix errors introduced by the refactoring.

### Stage 5: Final Report
Summarize:

- Pages audited.
- Pages refactored.
- Files created.
- Files modified.
- Components extracted.
- Shared components identified.
- Duplicated code removed.
- Validation results.
- Remaining issues.

## 8. Execution Rules

- Never refactor the entire application blindly.
- Audit before implementation.
- Refactor incrementally.
- Verify each page before moving to the next.
- Do not delete files without checking dependencies.
- Do not introduce unnecessary libraries.
- Follow the project's existing conventions where appropriate.
- Prefer simple, readable, maintainable solutions.
- Ask questions when an architectural decision is ambiguous or could affect existing behavior.

## Final Objective

Build a clean, modular, scalable, and maintainable enterprise frontend architecture.

Every page should be easy to understand, every component should have a clear responsibility, and shared functionality should be reused appropriately.

**Architecture quality and functional stability always take priority over the 100-line guideline.**