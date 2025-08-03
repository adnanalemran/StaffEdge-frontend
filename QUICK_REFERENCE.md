# Quick Reference - Timesheet Management System

## 🎯 Project Overview
Full-stack timesheet management application with clean architecture

## 🔧 Tech Stack
- **Backend**: ASP.NET Core 9.0, Entity Framework Core, SQL Server
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Authentication**: JWT Bearer tokens
- **Architecture**: Clean Architecture (API → BLL → DAL → DTO)

## 📋 Core Features
1. **User Management** - Authentication, profiles, role-based access
2. **Timesheet Management** - Create, edit, approve timesheets
3. **Holiday Management** - Configure holidays and leave
4. **Working Day Configuration** - Set working hours and days
5. **Role Management** - User roles and permissions
6. **Reporting** - Timesheet reports and analytics

## 🗂️ Key Directories

### Backend
```
Backend/           - Main API controllers and configuration
Timesheet.BLL/     - Business logic services
Timesheet.DAL/     - Data access layer (EF Core)
Timesheet.DTO/     - Data transfer objects
TimesheetManagement.Common/ - Shared utilities
```

### Frontend
```
src/pages/         - All page components
src/services/      - API service layer
src/components/    - Reusable UI components
src/layout/        - Layout components
src/router/        - Route configuration
```

## 🚀 Quick Start Commands

### Backend
```bash
cd Backend
dotnet restore
dotnet build
dotnet run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔗 API Endpoints
- `/api/timesheet` - Timesheet operations
- `/api/user` - User management
- `/api/holiday` - Holiday management
- `/api/workingday` - Working day configuration
- `/api/rolemanagement` - Role management

## 📱 Frontend Routes
- `/dashboard` - Main dashboard
- `/timesheet/*` - Timesheet management
- `/profile` - User profile
- `/holidays` - Holiday management
- `/admin/*` - Admin panels

## 🗄️ Database Tables
1. Users
2. Timesheets
3. Holidays
4. WorkingDays
5. (Common audit fields in base entity)

## 📝 Development Notes
- Uses AutoMapper for DTO mapping
- Global exception handling middleware
- JWT authentication throughout
- Responsive design with TailwindCSS
- TypeScript for type safety
- React Query for server state management
