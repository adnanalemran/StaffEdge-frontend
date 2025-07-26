# Auto-Logout Route Protection System

This document describes the enhanced route protection system with automatic logout functionality for unauthorized access attempts.

## Overview

The auto-logout system provides comprehensive route protection with the following features:

- **Role-based access control** with automatic logout
- **Real-time permission checking** on route access
- **Toast notifications** for unauthorized access attempts
- **Configurable behavior** for different protection levels
- **React hooks** for easy integration

## Components

### 1. Enhanced Route Utilities (`src/routes/utils.ts`)

#### `checkRouteAccess(path, isAuthenticated, userRole, logoutFunction)`

Enhanced route access checker with automatic logout:

```typescript
const accessResult = checkRouteAccess(
  ROUTES.HOLIDAY_MANAGEMENT,
  isAuthenticated,
  user?.role,
  logout // Auto-logout function
);
```

#### `checkRouteAccessWithAutoLogout()`

Alias for the enhanced route access checker.

#### `useRouteGuard()`

React hook for route protection in components.

### 2. Route Protection Hook (`src/hooks/useRouteProtection.ts`)

#### `useRouteProtection(currentPath, options)`

Main hook for route protection with auto-logout:

```typescript
const { isAuthorized } = useRouteProtection(ROUTES.HOLIDAY_MANAGEMENT, {
  requiredRoles: [USER_ROLES.ADMIN, USER_ROLES.USER],
  autoLogout: true,
  showToast: true,
});
```

**Options:**
- `requiredRoles`: Array of allowed user roles
- `autoLogout`: Enable/disable automatic logout (default: true)
- `showToast`: Show toast notifications (default: true)
- `redirectTo`: Custom redirect path

#### `withRouteProtection(Component, requiredRoles, options)`

HOC for protecting components:

```typescript
const ProtectedComponent = withRouteProtection(
  MyComponent,
  [USER_ROLES.ADMIN], // Required roles
  { autoLogout: true }
);
```

#### `useCanAccessRoute(path)`

Hook to check if user can access a specific route:

```typescript
const { canAccess, reason } = useCanAccessRoute(ROUTES.HOLIDAY_MANAGEMENT);
```

### 3. Enhanced Private Route (`src/components/auth/EnhancedPrivateRoute.tsx`)

Advanced route protection component:

```typescript
<EnhancedPrivateRoute 
  requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.USER]}
  autoLogout={true}
  showUnauthorizedToast={true}
  fallbackPath={ROUTES.LOGIN}
>
  <HolidayManagement />
</EnhancedPrivateRoute>
```

**Props:**
- `requiredRoles`: Required user roles for access
- `autoLogout`: Enable automatic logout (default: true)
- `showUnauthorizedToast`: Show toast notifications (default: true)
- `fallbackPath`: Redirect path for unauthorized users

### 4. Role Constants (`src/constants/roles.ts`)

Centralized role management:

```typescript
export const USER_ROLES = {
  ADMIN: 1,
  USER: 2,
  GUEST: 3,
} as const;
```

## Usage Examples

### 1. Component-Level Protection

```typescript
import { useRouteProtection } from '../hooks/useRouteProtection';
import { ROUTES } from '../routes';
import { USER_ROLES } from '../constants/roles';

function HolidayManagement() {
  const { isAuthorized } = useRouteProtection(ROUTES.HOLIDAY_MANAGEMENT, {
    requiredRoles: [USER_ROLES.ADMIN, USER_ROLES.USER],
    autoLogout: true,
    showToast: true,
  });

  if (!isAuthorized) {
    return null; // Will redirect automatically
  }

  return <div>Holiday Management Content</div>;
}
```

### 2. Route-Level Protection

```typescript
// In App.tsx
<Route path={ROUTES.HOLIDAY_MANAGEMENT} element={
  <EnhancedPrivateRoute 
    requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.USER]}
    autoLogout={true}
  >
    <HolidayManagement />
  </EnhancedPrivateRoute>
} />
```

### 3. HOC Protection

```typescript
const ProtectedSettings = withRouteProtection(
  SettingsComponent,
  [USER_ROLES.ADMIN], // Admin only
  { 
    autoLogout: true,
    showToast: true 
  }
);
```

### 4. Manual Access Check

```typescript
import { useCanAccessRoute } from '../hooks/useRouteProtection';

function NavigationMenu() {
  const { canAccess } = useCanAccessRoute(ROUTES.HOLIDAY_MANAGEMENT);

  return (
    <nav>
      {canAccess && (
        <Link to={ROUTES.HOLIDAY_MANAGEMENT}>Holiday Management</Link>
      )}
    </nav>
  );
}
```

## Auto-Logout Behavior

### When Auto-Logout Triggers

1. **Insufficient Role Permissions**: User tries to access a route requiring higher privileges
2. **Role Mismatch**: User's role is not in the required roles list
3. **Invalid Route Access**: Accessing routes that don't exist or are misconfigured

### Auto-Logout Process

1. **Detection**: System detects unauthorized access attempt
2. **Logging**: Warning logged to console with details
3. **Notification**: Toast notification shown to user (if enabled)
4. **Logout**: User session cleared and tokens removed
5. **Redirect**: User redirected to login page

### Example Auto-Logout Flow

```
User (role: 3 - Guest) tries to access /holiday-management
↓
System checks: Required roles [1, 2] vs User role [3]
↓
Mismatch detected → Auto-logout triggered
↓
Console log: "Access denied. User role 3 not in required roles: [1, 2]. Auto-logout triggered."
↓
Toast: "Access denied. You have been logged out due to insufficient permissions."
↓
User session cleared
↓
Redirect to login page
```

## Configuration

### Global Configuration

```typescript
// Default settings for auto-logout
const DEFAULT_AUTO_LOGOUT_CONFIG = {
  enabled: true,
  showToast: true,
  logToConsole: true,
  redirectTo: ROUTES.LOGIN,
};
```

### Per-Component Configuration

```typescript
// Disable auto-logout for specific components
const { isAuthorized } = useRouteProtection(path, {
  autoLogout: false, // Just redirect, don't logout
  showToast: false,  // Silent failure
});
```

### Route-Level Configuration

```typescript
// Different behavior for different routes
<EnhancedPrivateRoute 
  autoLogout={false}           // For less sensitive routes
  fallbackPath={ROUTES.HOME}   // Redirect to home instead of login
>
  <SomeComponent />
</EnhancedPrivateRoute>
```

## Security Considerations

### 1. Role Validation

- All role checks are performed server-side
- Client-side validation is for UX only
- JWT tokens contain role information
- Roles are validated on every route access

### 2. Session Management

- Auto-logout clears all client-side session data
- JWT tokens are removed from localStorage
- User state is reset to unauthenticated
- All API requests will fail until re-authentication

### 3. Audit Trail

- All unauthorized access attempts are logged
- Console warnings provide detailed information
- User actions can be tracked for security monitoring

## Best Practices

### 1. Use Appropriate Protection Levels

```typescript
// High-security routes (Admin only)
<EnhancedPrivateRoute requiredRoles={[USER_ROLES.ADMIN]} autoLogout={true}>

// Medium-security routes (Admin + User)
<EnhancedPrivateRoute requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.USER]} autoLogout={true}>

// Low-security routes (All authenticated users)
<PrivateRoute> // Standard protection without role requirements
```

### 2. Graceful Degradation

```typescript
// Check access before rendering sensitive UI
const { canAccess } = useCanAccessRoute(ROUTES.ADMIN_PANEL);

return (
  <div>
    <h1>Dashboard</h1>
    {canAccess && <AdminControls />}
    <UserContent />
  </div>
);
```

### 3. User Feedback

```typescript
// Always provide clear feedback
const { isAuthorized } = useRouteProtection(path, {
  showToast: true, // Let users know why they're being redirected
});
```

### 4. Testing Considerations

```typescript
// Mock auto-logout in tests
const mockLogout = jest.fn();
const { result } = renderHook(() => 
  useRouteProtection(ROUTES.ADMIN, { autoLogout: false })
);
```

## Troubleshooting

### Common Issues

1. **Hooks called conditionally**: Ensure route protection hooks are called before any early returns
2. **Infinite redirect loops**: Check that fallback routes are accessible to the user
3. **Session not clearing**: Verify logout function is properly connected
4. **Toast not showing**: Ensure react-toastify is properly configured

### Debug Mode

```typescript
// Enable detailed logging for debugging
const { isAuthorized } = useRouteProtection(path, {
  autoLogout: true,
  showToast: true,
  // Add custom debugging
});

console.log('Route protection debug:', {
  path,
  userRole: user?.role,
  isAuthenticated,
  isAuthorized,
});
```

This system provides comprehensive protection against unauthorized access while maintaining a smooth user experience through automatic session management.
