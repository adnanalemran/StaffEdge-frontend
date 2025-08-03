# Timesheet Management System - Complete Project Index

## Project Overview
A full-stack timesheet management application built with:
- **Backend**: ASP.NET Core 9.0 Web API with Entity Framework Core
- **Frontend**: React.js with TypeScript and Vite
- **Database**: SQL Server
- **Architecture**: Clean Architecture with separation of concerns

---

## 🏗️ Backend Structure (.NET Core 9.0)

### Main API Project (`Backend/`)
```
Backend/
├── Controllers/                     # API Controllers
│   ├── HolidayController.cs        # Holiday management endpoints
│   ├── RoleManagementController.cs # Role and permission management
│   ├── TimesheetController.cs      # Timesheet CRUD operations
│   ├── UserController.cs           # User management endpoints
│   └── WorkingDayController.cs     # Working day configuration
├── Models/                         # DTOs and Profiles
│   ├── HolidayProfile.cs           # AutoMapper profile for holidays
│   ├── RoleManagementProfile.cs    # AutoMapper profile for roles
│   ├── TimesheetProfile.cs         # AutoMapper profile for timesheets
│   ├── TimesheetValidationAttribute.cs # Custom validation attribute
│   ├── UserProfile.cs              # AutoMapper profile for users
│   └── WorkingDayProfile.cs        # AutoMapper profile for working days
├── Properties/
│   └── launchSettings.json         # Development launch settings
├── Program.cs                      # Application entry point and configuration
├── GlobalExceptionMiddleware.cs    # Global error handling middleware
├── appsettings.json               # Production configuration
├── appsettings.Development.json   # Development configuration
├── TimesheetManagement.API.csproj # Project file
└── *.http                         # HTTP test files (Backend.http, RoleManagement.http, WorkingDay.http)
```

### Business Logic Layer (`Timesheet.BLL/`)
```
Timesheet.BLL/
├── Interface/                      # Service interfaces
│   ├── IHolidayService.cs         # Holiday service contract
│   ├── IRoleManagementService.cs  # Role management service contract
│   ├── ITimesheetService.cs       # Timesheet service contract
│   ├── IUserService.cs            # User service contract
│   └── IWorkingDayService.cs      # Working day service contract
├── Services/                       # Service implementations
│   ├── HolidayService.cs          # Holiday business logic
│   ├── JwtTokenHelper.cs          # JWT token utilities
│   ├── RoleManagementService.cs   # Role management business logic
│   ├── TimesheetService.cs        # Timesheet business logic
│   ├── UserService.cs             # User business logic
│   └── WorkingDayService.cs       # Working day business logic
└── TimesheetManagement.BLL.csproj # Project file
```

### Data Access Layer (`Timesheet.DAL/`)
```
Timesheet.DAL/
├── Context/
│   └── ApplicationDBContext.cs    # Entity Framework DbContext
├── Domain/                        # Entity models
│   ├── Common.cs                  # Base entity class
│   ├── Holiday.cs                 # Holiday entity
│   ├── Timesheet.cs              # Timesheet entity
│   ├── User.cs                   # User entity
│   └── WorkingDay.cs             # Working day entity
├── Interface/                     # Repository interfaces
│   ├── IHolidayRepository.cs     # Holiday repository contract
│   ├── IRoleManagementRepository.cs # Role repository contract
│   ├── ITimesheetRepository.cs   # Timesheet repository contract
│   ├── IUserRepository.cs        # User repository contract
│   └── IWorkingDayRepository.cs  # Working day repository contract
├── Repositories/                  # Repository implementations
│   ├── HolidayRepository.cs      # Holiday data access
│   ├── RoleManagementRepository.cs # Role data access
│   ├── TimesheetRepository.cs    # Timesheet data access
│   ├── UserRepository.cs         # User data access
│   └── WorkingDayRepository.cs   # Working day data access
├── Migrations/                    # Entity Framework migrations
│   ├── 20250717103736_Initial.cs
│   ├── 20250717104010_InitialCreate.cs
│   ├── 20250726195906_AddWorkingDayEntity.cs
│   ├── 20250726221257_AddHolidayEntity.cs
│   ├── 20250726225824_UpdateUserModelWithExtendedFields.cs
│   ├── 20250726231406_EnhanceTimesheetModel.cs
│   └── ApplicationDBContextModelSnapshot.cs
└── TimesheetManagement.DAL.csproj # Project file
```

### Data Transfer Objects (`Timesheet.DTO/`)
```
Timesheet.DTO/
├── HolidayDto.cs                  # Holiday DTOs
├── JwtSettings.cs                 # JWT configuration model
├── JwtTokenHelper.cs              # JWT utilities
├── RoleManagementDto.cs           # Role management DTOs
├── TimesheetDto.cs                # Timesheet DTOs
├── UserDto.cs                     # User DTOs
├── WorkingDayDto.cs               # Working day DTOs
├── Class1.cs                      # Default class file
└── Timesheet.DTO.csproj           # Project file
```

### Common Utilities (`TimesheetManagement.Common/`)
```
TimesheetManagement.Common/
├── JwtTokenHelper.cs              # JWT token utilities
├── TimesheetValidationAttribute.cs # Custom validation
└── TimesheetManagement.Common.csproj # Project file
```

---

## 🎨 Frontend Structure (React + TypeScript)

### Main Application (`frontend/`)
```
frontend/
├── public/                        # Static assets
│   ├── images/                    # Image assets
│   │   ├── user/                 # User avatars (user-01.jpg to user-19.jpg)
│   │   ├── logo/                 # Logos (logo.png, auth-logo.png, etc.)
│   │   ├── icons/                # Icon files
│   │   ├── product/              # Product images
│   │   ├── grid-image/           # Grid layout images
│   │   ├── country/              # Country flags
│   │   ├── task/                 # Task-related images
│   │   ├── chat/                 # Chat images
│   │   ├── error/                # Error page images (404.svg)
│   │   ├── shape/                # Shape elements
│   │   └── video-thumb/          # Video thumbnails
│   ├── favicon.png               # Site favicon
│   └── favicon.ico               # Alternate favicon
├── src/                          # Source code
│   ├── components/               # Reusable components
│   ├── config/                   # Configuration files
│   ├── context/                  # React context providers
│   ├── hooks/                    # Custom React hooks
│   ├── icons/                    # Icon components
│   ├── layout/                   # Layout components
│   │   ├── AppHeader.tsx         # Header component
│   │   ├── AppLayout.tsx         # Main layout wrapper
│   │   ├── AppSidebar.tsx        # Sidebar navigation
│   │   ├── Backdrop.tsx          # Backdrop component
│   │   └── SidebarWidget.tsx     # Sidebar widget
│   ├── lib/                      # Utility libraries
│   │   └── utils.ts              # Utility functions
│   ├── pages/                    # Page components
│   │   ├── AboutUs/              # About us pages
│   │   │   ├── AboutUs.tsx
│   │   │   └── AboutUsPage.tsx
│   │   ├── AuthPages/            # Authentication pages
│   │   │   ├── AuthPageLayout.tsx
│   │   │   ├── SignIn.tsx
│   │   │   └── SignUp.tsx
│   │   ├── Charts/               # Chart components
│   │   │   └── BarChart.tsx
│   │   ├── Dashboard/            # Dashboard pages
│   │   │   └── Home.tsx
│   │   ├── Forms/                # Form components
│   │   │   └── FormElements.tsx
│   │   ├── HelpInfo/             # Help information pages
│   │   │   ├── HelpInfo.tsx
│   │   │   └── HelpInfoPage.tsx
│   │   ├── OtherPage/            # Other utility pages
│   │   │   ├── ComeInSoon.tsx
│   │   │   └── NotFound.tsx
│   │   ├── RoleManagement/       # Role management pages
│   │   │   ├── RoleManagement.tsx
│   │   │   └── index.ts
│   │   ├── Timesheet/            # Timesheet management pages
│   │   │   ├── TimesheetApproval.tsx
│   │   │   ├── TimesheetCreate.tsx
│   │   │   ├── TimesheetEdit.tsx
│   │   │   └── TimesheetReports.tsx
│   │   ├── UiElements/           # UI element demos
│   │   │   ├── Alerts.tsx
│   │   │   ├── Avatars.tsx
│   │   │   ├── Badges.tsx
│   │   │   ├── Buttons.tsx
│   │   │   └── Images.tsx
│   │   ├── Weekend/              # Weekend configuration
│   │   │   └── WeekendPage.tsx
│   │   ├── Blank.tsx             # Blank page template
│   │   ├── Calendar.tsx          # Calendar page
│   │   ├── EditProfile.tsx       # Profile editing
│   │   ├── HolidayManagement.tsx # Holiday management
│   │   └── UserProfiles.tsx      # User profile management
│   ├── router/                   # Routing configuration
│   │   ├── PrivateRoute.tsx      # Protected route component
│   │   └── Router.tsx            # Main router configuration
│   ├── services/                 # API service layer
│   │   ├── holidayService.ts     # Holiday API calls
│   │   ├── roleManagementService.ts # Role management API calls
│   │   ├── timesheetService.ts   # Timesheet API calls
│   │   ├── userProfileService.ts # User profile API calls
│   │   └── workingDayService.ts  # Working day API calls
│   ├── types/                    # TypeScript type definitions
│   │   └── user.ts               # User type definitions
│   ├── utils/                    # Utility functions
│   │   ├── http.ts               # HTTP client configuration
│   │   └── imgbbUpload.ts        # Image upload utilities
│   ├── App.tsx                   # Main App component
│   ├── main.tsx                  # Application entry point
│   ├── index.css                 # Global styles
│   ├── svg.d.ts                  # SVG type declarations
│   └── vite-env.d.ts            # Vite environment types
├── package.json                  # Dependencies and scripts
├── package-lock.json            # Lock file
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── tsconfig.app.json            # App-specific TypeScript config
├── tsconfig.node.json           # Node-specific TypeScript config
├── eslint.config.js             # ESLint configuration
├── postcss.config.js            # PostCSS configuration
├── bun.lock                     # Bun lock file
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── LICENSE.md                   # License file
├── README.md                    # Frontend documentation
├── banner.png                   # Project banner
└── index.html                   # HTML template
```

---

## 📦 Key Dependencies

### Backend Dependencies
- **ASP.NET Core 9.0** - Web framework
- **Entity Framework Core 9.0** - ORM
- **SQL Server** - Database provider
- **AutoMapper** - Object mapping
- **JWT Bearer Authentication** - Security
- **Scalar** - API documentation
- **CoreApiResponse** - Standardized API responses

### Frontend Dependencies
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **TanStack Query** - Data fetching
- **React Hook Form** - Form handling
- **FullCalendar** - Calendar component
- **Chart.js & ApexCharts** - Data visualization
- **Tailwind CSS** - Styling framework

---

## 🗄️ Database Schema

### Core Entities
1. **User** - User management and authentication
2. **Timesheet** - Time tracking records
3. **Holiday** - Holiday management
4. **WorkingDay** - Working day configuration
5. **Common** - Base entity with audit fields

---

## 🔧 Configuration Files

### Backend Configuration
- `appsettings.json` - Production settings
- `appsettings.Development.json` - Development settings
- `launchSettings.json` - Debug launch profiles
- Various `.csproj` files - Project configurations

### Frontend Configuration
- `package.json` - NPM dependencies and scripts
- `vite.config.ts` - Vite build configuration
- `tsconfig.*.json` - TypeScript configurations
- `eslint.config.js` - Linting rules
- `.env` - Environment variables

---

## 🧪 Test Files
- `api_test_script.ps1` - API testing script
- `authenticated_api_test.ps1` - Authenticated API tests
- `fixed_api_test.ps1` - Fixed API test script
- `simple_api_test.ps1` - Simple API tests
- Various `.http` files - HTTP request collections

---

## 📚 Documentation
- `TIMESHEET_MODULE_DOCUMENTATION.md` - Timesheet module docs
- `USER_PROFILE_UPDATES.md` - User profile update docs
- `WORKING_DAY_API.md` - Working day API documentation
- Frontend `README.md` - Frontend setup and usage
- Backend `README.md` - Backend setup and usage

---

## 🚀 Build Artifacts
- `bin/` and `obj/` folders in .NET projects
- `node_modules/` (not shown, excluded by .gitignore)
- `dist/` (generated during build)

---

## 📁 Project Structure Summary

**Total Files**: ~820 files across the entire project
- **Backend**: ~200+ files (including migrations, bin/obj)
- **Frontend**: ~600+ files (including node_modules, assets)
- **Configuration**: ~20 files
- **Documentation**: 5+ markdown files
- **Test Scripts**: 4 PowerShell scripts

This comprehensive timesheet management system follows modern software architecture patterns with clear separation of concerns, making it maintainable and scalable.
