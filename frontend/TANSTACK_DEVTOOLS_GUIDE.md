# TanStack Query DevTools Guide

## 🔧 **DevTools Location & Access**

The TanStack Query DevTools are configured and ready to use in your application. Here's how to access and use them:

### **Finding the DevTools**
1. **Look for the floating button**: In the bottom-left corner of your browser window, you'll see a small React Query logo button
2. **Button appearance**: It appears as a small circular button with the React Query/TanStack Query logo
3. **Always visible**: The DevTools button is visible on all pages of the application

### **Opening the DevTools**
- **Click the floating button** to toggle the DevTools panel open/closed
- **Position**: The panel opens at the bottom of the screen
- **Resizable**: You can drag the top edge to resize the panel height

## 🛠 **DevTools Features**

### **Main Panel Sections**

#### 1. **Query Inspector**
- **All Queries**: Lists all active queries in your application
- **Query Status**: Shows status (fresh, fetching, stale, inactive, etc.)
- **Query Keys**: Displays the unique keys used to identify each query
- **Data Preview**: Quick preview of cached data

#### 2. **Query Details** (Click on any query)
- **Query Information**: Key, status, last updated time
- **Data Explorer**: Full JSON tree view of the cached data
- **Query Actions**: Manual refetch, invalidate, remove from cache
- **Network Info**: Request/response details if available

#### 3. **Settings Panel**
- **Auto-refresh**: Toggle automatic UI updates
- **Position**: Change DevTools panel position
- **Theme**: Toggle between light/dark themes

## 📊 **Understanding Query States**

### **Status Colors & Meanings**
- 🟢 **Fresh**: Data is fresh and being displayed
- 🟡 **Fetching**: Currently fetching new data
- 🟠 **Stale**: Data is stale but still being displayed
- ⚫ **Inactive**: Query is not currently being used
- 🔴 **Error**: Query failed with an error

### **Common Status Indicators**
- **Loading**: First time data fetch in progress
- **Success**: Data successfully loaded and cached
- **Error**: Network or server error occurred
- **Idle**: Query hasn't run yet

## 🚀 **Demo Page Features**

Visit `/devtools-demo` to see the DevTools in action:

### **Live Query Monitoring**
- Real-time status updates for Time Sheets and Users queries
- Data count displays
- Manual refetch buttons to trigger query updates

### **Interactive Elements**
- **Refetch Buttons**: Manually trigger data refetching
- **Status Indicators**: Visual feedback for query states
- **Sample Data**: Preview of actual cached data

## 🎯 **Common Use Cases**

### **Development Debugging**
1. **Check if queries are running**: Look for active queries in the list
2. **Inspect cached data**: Click on a query to see full data structure
3. **Monitor network requests**: See when and why queries are triggered
4. **Test cache behavior**: Use invalidate/refetch actions

### **Performance Analysis**
1. **Cache hit rates**: See how often data is served from cache vs. network
2. **Query frequency**: Monitor how often queries are running
3. **Data freshness**: Check stale time and cache invalidation patterns
4. **Background updates**: Observe automatic refetching behavior

### **Error Investigation**
1. **Error details**: Click on failed queries to see error information
2. **Retry behavior**: Watch automatic retry attempts
3. **Network issues**: Identify connection problems
4. **Invalid data**: Spot data validation issues

## 🔍 **Step-by-Step Demo**

### **Try These Actions:**
1. **Open DevTools**: Click the floating button in bottom-left
2. **Find active queries**: Look for `['timeSheets']` and `['users']` queries
3. **Click on a query**: Explore the detailed view
4. **Use refetch buttons**: On the demo page, click "Refetch Data" buttons
5. **Watch real-time updates**: See how the DevTools update instantly
6. **Check cache data**: Explore the JSON tree view of cached data

### **Experiment with States:**
1. **Trigger loading**: Use refetch buttons to see fetching state
2. **Simulate errors**: If backend is down, you'll see error states
3. **Cache behavior**: Notice how data persists between page refreshes
4. **Background updates**: Watch automatic refetching after stale time

## ⚙️ **Configuration Details**

### **Current Settings**
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,                    // Retry failed queries once
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
      staleTime: 5 * 60 * 1000,   // Data is fresh for 5 minutes
    },
  },
});
```

### **DevTools Configuration**
```tsx
<ReactQueryDevtools 
  initialIsOpen={false}      // Start with DevTools closed
  buttonPosition="bottom-left" // Position of floating button
  position="bottom"          // Position of DevTools panel
/>
```

## 📝 **Query Keys in Use**

- **`['timeSheets']`**: All time sheet records
- **`['users']`**: All user records

## 🎨 **Visual Guide**

### **DevTools Button Location**
```
Browser Window
┌─────────────────────────────┐
│                             │
│        Your App             │
│                             │
│                             │
│                             │
│ ⚛️ <- TanStack Button       │
└─────────────────────────────┘
```

### **DevTools Panel Layout**
```
┌─ Queries ──┬─ Settings ─┐
│ timeSheets  │ Auto-refresh│
│ users       │ Position   │
├─────────────┼────────────┤
│ Query Details            │
│ { data: ... }           │
└─────────────────────────┘
```

## 🏁 **Quick Start**

1. **Navigate to**: [http://localhost:5174/devtools-demo](http://localhost:5174/devtools-demo)
2. **Find**: React Query button in bottom-left corner
3. **Click**: Open the DevTools panel
4. **Explore**: Click on queries to see details
5. **Test**: Use refetch buttons to see live updates

The DevTools provide invaluable insights into your application's data fetching behavior and are essential for debugging and optimizing TanStack Query usage!
