# Timesheet Backend API

A secure ASP.NET Core Web API for time-tracking and user management, featuring JWT authentication and role-based access. Users can register, log in, and manage timesheet entries associated with their accounts.

---

## Features
- User registration and login (with JWT token issuance)
- Secure endpoints (JWT required)
- Timesheet CRUD (Create, Read, Update, Delete)
- User CRUD (admin only)
- Category support (Present, Absent, Leave)
- Entity Framework Core with SQL Server
- Validation and error handling

---

## Getting Started

### Prerequisites
- [.NET 9 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/9.0)
- SQL Server (local or remote)

### Setup
1. **Clone the repository:**
   ```sh
   git clone <your-repo-url>
   cd Backend
   ```
2. **Configure the database:**
   - Edit `appsettings.json` and set your SQL Server connection string under `ConnectionStrings:DefaultConnection`.
3. **Apply migrations:**
   ```sh
   dotnet ef database update
   ```
4. **Run the API:**
   ```sh
   dotnet run
   ```
   The API will be available at `http://localhost:5059` (see launch output).

---

## API Endpoints

### User APIs
- `POST /api/user/register` — Register a new user
- `POST /api/user/login` — Log in and receive a JWT token
- `GET /api/user/getall` — List all users (**JWT required**)
- `GET /api/user/getbyid/{id}` — Get user by ID (**JWT required**)
- `PUT /api/user/update/{id}` — Update user (**JWT required**)
- `DELETE /api/user/delete/{id}` — Delete user (**JWT required**)

### Timesheet APIs
- `POST /api/timesheet/create` — Create a timesheet (**JWT required**)
- `GET /api/timesheet/getall` — List all timesheets (**JWT required**)
- `GET /api/timesheet/getbyid/{id}` — Get timesheet by ID (**JWT required**)
- `GET /api/timesheet/getbyuserid/{userId}` — Get timesheets for a user (**JWT required**)
- `GET /api/timesheet/getbydaterange?userId=1&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` — Get timesheets by date range (**JWT required**)
- `GET /api/timesheet/getbycategory?userId=1&category=2` — Get timesheets by category (**JWT required**)
- `PUT /api/timesheet/update/{id}` — Update timesheet (**JWT required**)
- `DELETE /api/timesheet/delete/{id}` — Delete timesheet (**JWT required**)
- `GET /api/timesheet/getcategories` — List all categories (**JWT required**)

### Categories
- 1: Absent
- 2: Present
- 3: Leave

---

## Authentication
- All protected endpoints require a JWT token in the `Authorization` header:
  ```
  Authorization: Bearer <your_token>
  ```
- Obtain a token by logging in via `/api/user/login`.

---

## Example Requests

### Register
```http
POST /api/user/register
Content-Type: application/json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "photoURL": "https://example.com/photo.jpg",
  "gender": "Male"
}
```

### Login
```http
POST /api/user/login
Content-Type: application/json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Create Timesheet
```http
POST /api/timesheet/create
Authorization: Bearer <token>
Content-Type: application/json
{
  "date": "2024-01-15",
  "workingHours": 8.5,
  "task": "Development work",
  "comment": "Completed feature X",
  "category": 2,
  "userId": 1
}
```

---

## Troubleshooting
- **400 Bad Request:** Check for missing/invalid fields in your request body. The API returns detailed validation errors.
- **401 Unauthorized:** Ensure you include a valid JWT token in the `Authorization` header.
- **500 Internal Server Error:** Check your database connection and that migrations have been applied.
- **Timesheet creation fails:** Make sure the `userId` exists in the database and all required fields are present.

---

## Development & Testing
- Use the provided `Backend.http` or `test-apis.ps1` script to test endpoints.
- You can use Postman, curl, or any HTTP client.

---

## Project Structure
- `Controllers/` — API controllers
- `Models/` — Entity and DTO models
- `Manager/` — Business logic
- `Repository/` — Data access
- `Context/` — EF Core DB context
- `Interface/` — Interfaces for DI

---

## License
MIT (or your license here) 