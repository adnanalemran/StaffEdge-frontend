# Routes Module Documentation

This module provides a centralized route management system for the Timesheet application. It includes route constants, TypeScript types, utility functions, and navigation helpers.

## Overview

The routes module is organized into several files:

- `routes.ts` - Core route constants and metadata
- `types.ts` - TypeScript type definitions
- `utils.ts` - Utility functions for route operations
- `index.ts` - Main export file

## Usage

### Basic Route Usage

```typescript
import { ROUTES } from '../routes';

// Use route constants instead of hardcoded strings
<Link to={ROUTES.HOLIDAY_MANAGEMENT}>Holiday Management</Link>

// Navigate programmatically
navigate(ROUTES.TIME_SHEET);
```

### Route Groups

```typescript
import { ROUTE_GROUPS } from '../routes';

// Get all time management routes
const timeRoutes = ROUTE_GROUPS.TIME_MANAGEMENT;
// Returns: ['/time-sheet', '/holiday-management']
```

### Route Metadata

```typescript
import { ROUTE_METADATA } from '../routes';

const metadata = ROUTE_METADATA[ROUTES.HOLIDAY_MANAGEMENT];
console.log(metadata.title); // "Holiday Management"
console.log(metadata.requiresAuth); // true
console.log(metadata.requiredRoles); // [1, 2]
```

### Utility Functions

#### Generate Breadcrumbs

```typescript
import { generateBreadcrumbs } from '../routes';

const breadcrumbs = generateBreadcrumbs(ROUTES.HOLIDAY_MANAGEMENT);
// Returns: [
//   { label: 'Dashboard', path: '/', isActive: false },
//   { label: 'Holiday Management', path: '/holiday-management', isActive: true }
// ]
```

#### Check Route Access

```typescript
import { checkRouteAccess } from '../routes';

const result = checkRouteAccess(
  ROUTES.HOLIDAY_MANAGEMENT,
  true, // isAuthenticated
  1     // userRole (Admin = 1, User = 2, Guest = 3)
);

if (result.canAccess) {
  // User can access the route
} else {
  // Redirect to result.redirectTo
  navigate(result.redirectTo);
}
```

#### Page Title Generation

```typescript
import { getPageTitle } from '../routes';

const title = getPageTitle(ROUTES.HOLIDAY_MANAGEMENT);
// Returns: "Holiday Management | Timesheet"

// Use in component
useEffect(() => {
  document.title = getPageTitle(location.pathname);
}, [location.pathname]);
```

#### Build URLs with Parameters

```typescript
import { buildUrl } from '../routes';

const url = buildUrl(ROUTES.TIME_SHEET, { 
  month: '2025-01',
  view: 'weekly' 
});
// Returns: "/time-sheet?month=2025-01&view=weekly"
```

#### Route Matching

```typescript
import { matchesRoute } from '../routes';

const isActive = matchesRoute(location.pathname, ROUTES.TIME_SHEET);
// Use for highlighting active menu items
```

### Navigation with Role-Based Access

```typescript
import { getFilteredNavItems } from '../routes';

const filteredItems = getFilteredNavItems(
  navigationItems,
  isAuthenticated,
  userRole
);
// Returns only items the user can access
```

### TypeScript Types

```typescript
import type { RoutePaths, NavItem, BreadcrumbItem } from '../routes';

// Use in component props
interface NavigationProps {
  currentPath: RoutePaths;
  items: NavItem[];
}

// Use in state
const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);
```

## Route Structure

### Public Routes (No authentication required)
- `/login` - Sign In page
- `/signup` - Sign Up page
- `*` - 404 Not Found page

### Protected Routes (Authentication required)

#### Dashboard
- `/` - Main dashboard

#### Time Management
- `/time-sheet` - Time tracking interface
- `/holiday-management` - Holiday administration (Admin and User roles only)

#### User Management
- `/profile` - User profile page

#### Calendar & Events
- `/calendar` - Calendar view

#### UI Components
- `/form-elements` - Form components
- `/basic-tables` - Table components
- `/alerts`, `/avatars`, `/badges`, `/buttons`, `/images`, `/videos` - UI elements
- `/line-chart`, `/bar-chart` - Chart components

#### Utilities
- `/blank` - Blank page
- `/icons` - Icon gallery

## Adding New Routes

1. **Add route constant** in `routes.ts`:
```typescript
export const PROTECTED_ROUTES = {
  // ... existing routes
  NEW_FEATURE: '/new-feature',
} as const;
```

2. **Add route metadata**:
```typescript
export const ROUTE_METADATA = {
  // ... existing metadata
  [ROUTES.NEW_FEATURE]: {
    title: 'New Feature',
    breadcrumb: 'New Feature',
    icon: 'FeatureIcon',
    requiresAuth: true,
    requiredRoles: [1], // Admin only
  },
} as const;
```

3. **Add to route groups** (optional):
```typescript
export const ROUTE_GROUPS = {
  // ... existing groups
  NEW_FEATURES: [
    ROUTES.NEW_FEATURE,
  ],
} as const;
```

4. **Update App.tsx**:
```typescript
<Route path={ROUTES.NEW_FEATURE} element={
  <PrivateRoute>
    <NewFeature />
  </PrivateRoute>
} />
```

5. **Add to navigation** in `AppSidebar.tsx`:
```typescript
{
  name: "New Feature",
  icon: <FeatureIcon />,
  path: ROUTES.NEW_FEATURE
},
```

## Best Practices

1. **Always use route constants** instead of hardcoded strings
2. **Leverage TypeScript types** for better development experience
3. **Use utility functions** for common operations like breadcrumb generation
4. **Check route access** before rendering protected components
5. **Generate page titles** dynamically using route metadata
6. **Group related routes** for better organization

## Migration from Hardcoded Routes

To migrate existing hardcoded routes:

1. Replace string literals with constants:
```typescript
// Before
<Link to="/holiday-management">

// After
<Link to={ROUTES.HOLIDAY_MANAGEMENT}>
```

2. Update navigation and redirects:
```typescript
// Before
navigate('/time-sheet');

// After
navigate(ROUTES.TIME_SHEET);
```

3. Use metadata for dynamic content:
```typescript
// Before
<title>Holiday Management | Timesheet</title>

// After
<title>{getPageTitle(ROUTES.HOLIDAY_MANAGEMENT)}</title>
```

This centralized approach makes the application more maintainable, type-safe, and easier to refactor.
