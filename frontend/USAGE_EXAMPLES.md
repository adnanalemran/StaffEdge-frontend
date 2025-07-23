# Authentication System Usage Examples

## Updated for Your API Structure

Your login API returns:
```json
{
  "statusCode": 200,
  "message": "",
  "data": {
    "id": 4,
    "email": "adnan@gmail.com",
    "name": null,
    "photoURL": null,
    "gender": null,
    "bio": null,
    "role": 0,
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

## Using Authentication in Components

### Basic Authentication Check

```tsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.name || user.email.split('@')[0]}!</h1>
      <p>Your role: {user.role === 0 ? 'User' : user.role === 1 ? 'Admin' : 'Other'}</p>
    </div>
  );
}
```

### Using Authentication Utilities

```tsx
import { useAuthUtils } from '../hooks/useAuthUtils';

function UserProfile() {
  const { 
    getUserDisplayName, 
    getUserInitials, 
    getUserRoleName,
    isAdmin,
    isManager 
  } = useAuthUtils();

  return (
    <div>
      <div className="avatar">
        {getUserInitials()}
      </div>
      <h1>{getUserDisplayName()}</h1>
      <p>Role: {getUserRoleName()}</p>
      
      {isAdmin() && <AdminPanel />}
      {isManager() && <ManagerPanel />}
    </div>
  );
}
```

### Role-Based Access Control

```tsx
import { useAuthUtils } from '../hooks/useAuthUtils';

function Dashboard() {
  const { hasRole, hasAnyRole, isAdmin } = useAuthUtils();

  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* Only for specific role */}
      {hasRole(0) && <UserDashboard />}
      {hasRole(1) && <AdminDashboard />}
      
      {/* For multiple roles */}
      {hasAnyRole([1, 2]) && <ManagementTools />}
      
      {/* Using helper functions */}
      {isAdmin() && <SystemSettings />}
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
        <Route path="/admin" element={
          <PrivateRoute>
            <AdminOnly />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
```

## Role System

Based on your API, the role system works with numbers:

- `0` = User (default role)
- `1` = Admin  
- `2` = Manager
- `3` = Super Admin

### Helper Functions

```tsx
import { getRoleName, isAdminRole, isManagerRole } from '../utils/auth';

// Get role name
const roleName = getRoleName(user.role); // "User", "Admin", etc.

// Check privileges
const hasAdminAccess = isAdminRole(user.role); // true for roles 1, 2, 3
const hasManagerAccess = isManagerRole(user.role); // true for roles 2, 3
```

## User Data Structure

The `User` interface now matches your API:

```typescript
interface User {
  id: number;
  email: string;
  name: string | null;
  photoURL: string | null;
  gender: string | null;
  bio: string | null;
  role: number;
  token: string;
}
```

## Token Information

Your JWT token contains:
- `nameid`: User ID
- `email`: User email
- `role`: Role name (e.g., "User")
- `name`: User name
- `exp`: Expiration timestamp
- `iat`: Issued at timestamp

## Login Flow

1. User enters credentials
2. API call to `/user/login`
3. Response contains user data in `data` field
4. User data is mapped to our interface
5. Token is validated and stored
6. User is redirected to dashboard

## Logout Flow

1. User clicks logout button
2. `logout()` function is called
3. User state is cleared
4. localStorage is cleaned
5. User is redirected to login page

## Automatic Features

- **Persistent Login**: User stays logged in after page refresh
- **Token Validation**: Tokens are checked for expiration
- **Automatic Logout**: User is logged out when token expires
- **Error Handling**: Network errors and invalid tokens are handled gracefully
- **Loading States**: Smooth UX with loading indicators
