# Authentication System Documentation

## Overview

This authentication system provides a complete solution for user authentication with JWT token management, local storage persistence, and automatic session handling.

## Key Components

### 1. AuthContext (`src/context/AuthContext.tsx`)

The main authentication context that provides:

- **User State Management**: Stores user data including profile information and JWT token
- **Local Storage Persistence**: Automatically saves/loads user data from localStorage
- **Token Validation**: Checks token expiration on load and periodically
- **Automatic Logout**: Logs out users when tokens expire

#### Key Features:
- Saves user data to localStorage on login
- Loads user data from localStorage on app startup
- Validates JWT tokens before setting user state
- Automatically logs out users when tokens expire
- Provides loading state during authentication checks

#### API:
```typescript
interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}
```

### 2. PrivateRoute (`src/components/auth/PrivateRoute.tsx`)

A wrapper component that protects routes requiring authentication:

- Shows loading spinner while checking authentication
- Redirects to login page if user is not authenticated
- Preserves the intended destination URL for redirect after login

#### Usage:
```tsx
<PrivateRoute>
  <Dashboard />
</PrivateRoute>
```

### 3. SignInForm (`src/components/auth/SignInForm.tsx`)

The login form with enhanced features:

- Form validation and error handling
- Loading states during login
- Success/error toast notifications
- Automatic redirection after successful login
- Proper error handling for network issues

### 4. UserDropdown (`src/components/header/UserDropdown.tsx`)

User profile dropdown in the header:

- Displays user information
- Provides logout functionality
- Proper session termination with toast notifications

### 5. Authentication Utilities (`src/utils/auth.ts`)

Utility functions for JWT token management:

- `decodeToken()`: Decode JWT payload
- `isTokenExpired()`: Check if token is expired
- `isTokenExpiringSoon()`: Check if token expires soon
- `getTokenExpirationDate()`: Get expiration date
- `getTimeUntilExpiration()`: Get human-readable time until expiration

### 6. Authentication Hooks (`src/hooks/useAuthUtils.ts`)

Custom hook providing authentication utilities:

- `getUserFullName()`: Get user's full name
- `getUserInitials()`: Get user's initials for avatars
- `hasRole()`: Check user role
- `hasAnyRole()`: Check multiple roles
- `isTokenExpiringSoon()`: Token expiration check
- `getTokenTimeRemaining()`: Time until token expires

### 7. Loading Component (`src/components/ui/Loading.tsx`)

Reusable loading component for authentication states:

- Customizable size and message
- Consistent loading animation
- Dark mode support

## How It Works

### 1. User Login Flow

1. User enters credentials in `SignInForm`
2. Form submits to backend API via `http.post()`
3. Backend returns user data with JWT token
4. `AuthContext.login()` validates and stores user data
5. User data is saved to localStorage
6. User is redirected to intended destination

### 2. App Startup Flow

1. `AuthContext` loads on app startup
2. Checks localStorage for existing user data
3. Validates stored JWT token
4. If token is valid, user is authenticated
5. If token is expired, localStorage is cleared
6. Loading state is set to false

### 3. Route Protection

1. `PrivateRoute` checks `isAuthenticated` from context
2. Shows loading spinner while `isLoading` is true
3. Redirects to login if not authenticated
4. Renders protected component if authenticated

### 4. Automatic Logout

1. `AuthContext` sets up interval to check token expiration
2. Checks every minute if token is still valid
3. Automatically logs out user when token expires
4. Shows notification and clears localStorage

### 5. Manual Logout

1. User clicks logout in `UserDropdown`
2. `AuthContext.logout()` is called
3. User state is cleared
4. localStorage is cleaned
5. User is redirected to login page

## Usage Examples

### Basic Authentication Check

```tsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return <div>Welcome, {user.firstName}!</div>;
}
```

### Using Authentication Utilities

```tsx
import { useAuthUtils } from '../hooks/useAuthUtils';

function UserProfile() {
  const { getUserFullName, getUserInitials, hasRole } = useAuthUtils();

  return (
    <div>
      <div>{getUserInitials()}</div>
      <h1>{getUserFullName()}</h1>
      {hasRole('admin') && <AdminPanel />}
    </div>
  );
}
```

### Protecting Routes

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PrivateRoute from './components/auth/PrivateRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<SignIn />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
```

## Security Features

1. **JWT Token Validation**: All tokens are validated before use
2. **Automatic Expiration**: Tokens are checked for expiration automatically
3. **Secure Storage**: Sensitive data is properly managed in localStorage
4. **Error Handling**: Proper error handling for network and auth failures
5. **Session Management**: Clean session termination on logout/expiration

## Local Storage Management

The system uses localStorage with the key `timesheet_user` to persist:

- User profile information
- JWT authentication token
- User preferences (role, status, etc.)

Data is automatically cleaned when:
- User manually logs out
- Token expires
- Invalid token is detected
- App detects corrupted data

## Error Handling

The system handles various error scenarios:

- Network connection issues during login
- Invalid credentials
- Expired tokens
- Corrupted localStorage data
- Backend API errors

All errors are displayed to users via toast notifications and logged to console for debugging.
