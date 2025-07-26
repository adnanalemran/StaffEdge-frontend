# DataTable Component with Pagination

A reusable, feature-rich data table component built with React, TypeScript, and PropTypes validation. The component supports pagination, custom rendering, loading states, and more.

## Features

- ✅ **TypeScript Support** - Full type safety with generics
- ✅ **PropTypes Validation** - Runtime prop validation
- ✅ **Pagination** - Built-in pagination with customizable options
- ✅ **Custom Rendering** - Flexible column rendering with custom components
- ✅ **Loading States** - Built-in loading spinner
- ✅ **Empty States** - Customizable empty state messages
- ✅ **Serial Numbers** - Optional row numbering
- ✅ **Responsive Design** - Mobile-friendly table layout
- ✅ **Controlled/Uncontrolled** - Supports both internal and external state management

## Installation

```bash
npm install prop-types react-icons
```

## Basic Usage

```tsx
import DataTable from './components/common/DataTable';

const columns = [
  {
    key: 'id',
    header: 'ID'
  },
  {
    key: 'name',
    header: 'Name',
    render: (value, row) => (
      <span className="font-medium">{value}</span>
    )
  }
];

const data = [
  { id: 1, name: 'John Doe' },
  { id: 2, name: 'Jane Smith' }
];

<DataTable
  columns={columns}
  data={data}
  pagination={true}
  pageSize={10}
/>
```

## Props

### Required Props

| Prop | Type | Description |
|------|------|-------------|
| `columns` | `Column<T>[]` | Column configuration array |
| `data` | `T[]` | Data array to display |

### Optional Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `loading` | `boolean` | `false` | Show loading spinner |
| `emptyMessage` | `string` | `"No data available"` | Message when data is empty |
| `showSerialNumber` | `boolean` | `false` | Show row numbers |
| `className` | `string` | `""` | Additional CSS classes |

### Pagination Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `pagination` | `boolean` | `false` | Enable pagination |
| `pageSize` | `number` | `10` | Items per page |
| `currentPage` | `number` | `1` | Current page (controlled) |
| `onPageChange` | `(page: number) => void` | - | Page change handler |
| `pageSizeOptions` | `number[]` | `[5, 10, 25, 50, 100]` | Page size options |
| `onPageSizeChange` | `(pageSize: number) => void` | - | Page size change handler |
| `showPaginationInfo` | `boolean` | `true` | Show pagination info text |

## Column Configuration

```tsx
interface Column<T> {
  key: string;                    // Data key to access
  header: string | React.ReactNode; // Column header
  render?: (value: unknown, row: T) => React.ReactNode; // Custom renderer
}
```

### Column Examples

```tsx
const columns = [
  // Simple text column
  {
    key: 'name',
    header: 'Name'
  },
  
  // Custom header with JSX
  {
    key: 'email',
    header: (
      <div className="flex items-center">
        <EmailIcon />
        <span>Email</span>
      </div>
    )
  },
  
  // Custom cell rendering
  {
    key: 'status',
    header: 'Status',
    render: (value, row) => (
      <span className={`badge ${value === 'active' ? 'badge-success' : 'badge-error'}`}>
        {value}
      </span>
    )
  },
  
  // Action column
  {
    key: 'actions',
    header: 'Actions',
    render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={() => editUser(row.id)}>Edit</button>
        <button onClick={() => deleteUser(row.id)}>Delete</button>
      </div>
    )
  }
];
```

## Usage Examples

### 1. Basic Table without Pagination

```tsx
<DataTable
  columns={columns}
  data={data}
  showSerialNumber={true}
/>
```

### 2. Table with Internal Pagination State

```tsx
<DataTable
  columns={columns}
  data={data}
  pagination={true}
  pageSize={10}
  pageSizeOptions={[5, 10, 25]}
  showSerialNumber={true}
/>
```

### 3. Table with Controlled Pagination

```tsx
const [currentPage, setCurrentPage] = useState(1);
const [pageSize, setPageSize] = useState(10);

<DataTable
  columns={columns}
  data={data}
  pagination={true}
  currentPage={currentPage}
  pageSize={pageSize}
  onPageChange={setCurrentPage}
  onPageSizeChange={(newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page
  }}
  showSerialNumber={true}
/>
```

### 4. Table with Loading State

```tsx
<DataTable
  columns={columns}
  data={data}
  loading={isLoading}
  pagination={true}
/>
```

### 5. Table with Custom Empty Message

```tsx
<DataTable
  columns={columns}
  data={[]}
  emptyMessage="No users found. Please add some users first."
/>
```

## Styling

The component uses Tailwind CSS classes. You can customize the appearance by:

1. **Override CSS classes** - Pass custom `className` prop
2. **Modify component styles** - Edit the component's CSS classes directly
3. **Custom themes** - Apply your theme's color variables

## TypeScript

The component is fully typed with generics:

```tsx
interface User {
  id: number;
  name: string;
  email: string;
}

<DataTable<User>
  columns={columns}
  data={users}
  pagination={true}
/>
```

## PropTypes

Runtime validation is included for all props:

```javascript
DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      header: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
      render: PropTypes.func
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  // ... other props
};
```

## Advanced Features

### Serial Number with Pagination

When pagination is enabled, serial numbers automatically adjust for the current page:

```tsx
// Page 1: 1, 2, 3, 4, 5
// Page 2: 6, 7, 8, 9, 10
<DataTable
  columns={columns}
  data={data}
  pagination={true}
  pageSize={5}
  showSerialNumber={true}
/>
```

### Pagination Controls

The pagination component includes:
- **First/Last page buttons**
- **Previous/Next page buttons** 
- **Page number buttons** (smart truncation for large page counts)
- **Page size selector**
- **Results info** ("Showing 1 to 10 of 100 results")

## Performance Considerations

- **Client-side pagination** - All data is loaded at once
- **For large datasets** - Consider server-side pagination
- **Custom rendering** - Memoize complex render functions
- **State management** - Use controlled pagination for complex state

## Migration from Old Table

Replace existing table HTML with DataTable:

```tsx
// Old
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Email</th>
    </tr>
  </thead>
  <tbody>
    {data.map(row => (
      <tr key={row.id}>
        <td>{row.name}</td>
        <td>{row.email}</td>
      </tr>
    ))}
  </tbody>
</table>

// New
<DataTable
  columns={[
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' }
  ]}
  data={data}
  pagination={true}
/>
```

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- IE11+ (with polyfills)
- Mobile browsers (iOS Safari, Android Chrome)
