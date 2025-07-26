# Working Day Management API

This API provides endpoints to manage working days configuration for the timesheet application.

## Overview

The Working Day API allows administrators to:
- Configure which days of the week are working days
- View current working day configuration
- Initialize default working days (Monday to Friday)
- Manage individual working day settings

## Authentication

All endpoints require JWT authentication with Admin role.

## API Endpoints

### 1. Get Working Days Configuration
```
GET /api/workingday/getworkingdays
```
Returns the current working days configuration including all days and which ones are selected as working days.

**Response:**
```json
{
  "statusCode": 200,
  "message": "Working days configuration retrieved successfully",
  "data": {
    "workingDays": [
      {
        "id": 1,
        "dayOfWeek": "Mon",
        "isWorkingDay": true,
        "createdAt": "2025-01-27T10:00:00Z",
        "updatedAt": "2025-01-27T10:00:00Z"
      }
    ],
    "selectedWorkingDays": ["Mon", "Tue", "Wed", "Thu", "Fri"]
  }
}
```

### 2. Update Working Days
```
POST /api/workingday/updateworkingdays
```
Updates the working days configuration.

**Request Body:**
```json
{
  "workingDays": ["Mon", "Tue", "Wed", "Thu", "Fri"]
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Working days updated successfully",
  "data": ["Mon", "Tue", "Wed", "Thu", "Fri"]
}
```

### 3. Initialize Default Working Days
```
POST /api/workingday/initialize
```
Initializes working days with default settings (Monday to Friday).

### 4. Get All Working Days
```
GET /api/workingday/getall
```
Returns detailed information about all working day entries.

### 5. Get Working Day by ID
```
GET /api/workingday/getbyid/{id}
```
Returns a specific working day entry by ID.

### 6. Update Specific Working Day
```
PUT /api/workingday/update/{id}
```
Updates a specific working day entry.

### 7. Delete Working Day
```
DELETE /api/workingday/delete/{id}
```
Deletes a specific working day entry.

## Frontend Integration

The frontend `WeekendPage` component integrates with the API using the `workingDayService`:

### Features:
- **Load Configuration**: Automatically loads current working days on page load
- **Visual Interface**: Checkbox interface for selecting working days
- **Real-time Updates**: Save changes with immediate feedback
- **Error Handling**: Displays error and success messages
- **Loading States**: Shows loading indicators during API calls

### Usage:
1. Navigate to the Weekend Page (Admin only)
2. Select/deselect days using checkboxes
3. Click "Save Working Days" to persist changes
4. View current configuration in the preview section

## Database Schema

The `WorkingDays` table contains:
- `Id` (int, primary key)
- `DayOfWeek` (string, required) - "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
- `IsWorkingDay` (boolean) - Whether this day is a working day
- `CreatedAt` (datetime)
- `UpdatedAt` (datetime)

## Error Handling

The API includes comprehensive error handling:
- **401 Unauthorized**: Invalid or missing JWT token
- **403 Forbidden**: Non-admin users attempting to access admin endpoints
- **400 Bad Request**: Invalid input data (e.g., invalid day names)
- **404 Not Found**: Working day not found (for specific ID operations)
- **500 Internal Server Error**: Server-side errors

## Testing

Use the provided `WorkingDay.http` file to test the API endpoints:
1. First authenticate to get a JWT token
2. Use the token in subsequent requests
3. Test all CRUD operations

## Development Notes

- The API follows the n-tier architecture pattern
- AutoMapper is used for DTO mapping
- Entity Framework Core handles database operations
- CORS is configured to allow frontend integration
