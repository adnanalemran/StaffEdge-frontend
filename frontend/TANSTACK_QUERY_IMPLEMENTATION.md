# TanStack Query Implementation

This document outlines the implementation of TanStack Query (React Query) for data fetching in the TimeSheet application.

## 🚀 Features Implemented

### 1. TanStack Query Setup
- **QueryClient Configuration**: Set up with optimized default options
- **DevTools Integration**: React Query DevTools enabled for development
- **Global Provider**: QueryClientProvider wraps the entire application

### 2. API Layer Architecture
- **Service Layer**: `src/services/timeSheetApi.ts` - Centralized API functions
- **Custom Hooks**: `src/hooks/useTimeSheet.ts` - Query and mutation hooks
- **Type Safety**: Full TypeScript support with proper interfaces

### 3. Query Features
- **Data Fetching**: Automatic background refetching
- **Caching**: 5-minute stale time for time sheets, 10-minute for users
- **Loading States**: Built-in loading and error handling
- **Optimistic Updates**: Automatic cache invalidation after mutations

### 4. Mutation Features
- **Create**: Add new time sheets with user ID
- **Update**: Edit existing time sheets
- **Delete**: Remove time sheets with confirmation
- **Toast Notifications**: Success and error feedback

### 5. UI Enhancements
- **Loading Indicators**: Table loading states and button states
- **Error Handling**: Graceful error display in table
- **Search Functionality**: Real-time filtering of time sheets
- **Disabled States**: Prevent actions during mutations

## 📁 File Structure

```
src/
├── services/
│   └── timeSheetApi.ts          # API service functions
├── hooks/
│   └── useTimeSheet.ts          # TanStack Query hooks
├── pages/custom/TimeSheet/
│   └── TimeSheet.tsx            # Updated component using queries
└── App.tsx                      # QueryClient provider setup
```

## 🔧 Configuration

### QueryClient Options
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});
```

### Query Keys
```typescript
export const QUERY_KEYS = {
  TIME_SHEETS: ['timeSheets'],
  USERS: ['users'],
} as const;
```

## 🎯 Usage Examples

### Data Fetching
```typescript
const { data: tableData = [], isLoading, error } = useTimeSheets();
```

### Creating Data
```typescript
const createMutation = useCreateTimeSheet();
createMutation.mutate(formData, {
  onSuccess: () => {
    // Handle success
  }
});
```

### Updating Data
```typescript
const updateMutation = useUpdateTimeSheet();
updateMutation.mutate({ id, data }, {
  onSuccess: () => {
    // Handle success
  }
});
```

### Deleting Data
```typescript
const deleteMutation = useDeleteTimeSheet();
deleteMutation.mutate(id);
```

## 🛠 DevTools

TanStack Query DevTools are enabled in development mode. Look for the React Query logo in the browser to:
- Monitor query states
- View cached data
- Debug network requests
- Analyze performance

## 🔄 Benefits Achieved

1. **Better Performance**: Intelligent caching and background updates
2. **Improved UX**: Loading states and optimistic updates
3. **Error Resilience**: Automatic retry and error handling
4. **Developer Experience**: DevTools for debugging and monitoring
5. **Type Safety**: Full TypeScript integration
6. **Scalability**: Centralized data management

## 📚 API Integration

The implementation uses the existing HTTP utility (`src/utils/http.ts`) which includes:
- Base URL configuration
- Authentication headers
- Request/response interceptors

## 🎨 UI States

### Loading States
- Table: "Loading..." message
- Buttons: "Saving..." text with disabled state
- Icons: Opacity and cursor changes during mutations

### Error States
- Table: "Error loading data" message
- Toast notifications for mutation errors

### Empty States
- Table: "No time sheets found" message when no data

## 🚦 Migration Guide

The TimeSheet component has been fully migrated from:
- Direct axios calls → TanStack Query hooks
- useState for data → Query cache management
- Manual loading states → Built-in query states
- useEffect for fetching → Automatic query triggers

All existing functionality is preserved while adding the benefits of modern data fetching patterns.
