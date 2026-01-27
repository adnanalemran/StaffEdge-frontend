# StaffEdge Frontend

A modern, responsive staff management system frontend built with React, TypeScript, and TanStack Router.

## 🚀 Features

### Core Functionality
- **User Management** - Complete user CRUD operations with role-based access control
- **Leave Management** - Apply, approve, reject, and track leave requests
- **Attendance Tracking** - Clock in/out with location tracking
- **WorkSheet Management** - Track daily work tasks and hours
- **Task Management** - Create, assign, and track tasks
- **Performance Reviews** - Employee performance evaluation system
- **Announcements** - Company-wide announcements and notifications
- **Reports & Analytics** - Comprehensive reporting with data visualization
- **AI Assistant** - Data analysis and insights from database
- **API Integration** - Third-party data integration with CSV import/export

### UI/UX Features
- 🌓 **Light/Dark Mode** - Automatic theme switching
- 📱 **Fully Responsive** - Mobile-first design
- ♿ **Accessible** - WCAG compliant components
- 🔍 **Global Search** - Command palette for quick navigation
- 🎨 **Modern UI** - Built with Shadcn UI and TailwindCSS
- 🌐 **RTL Support** - Right-to-left language support

## 🛠️ Tech Stack

### Core
- **React 19.2** - UI library
- **TypeScript 5.9** - Type safety
- **Vite 7.1** - Build tool and dev server
- **TanStack Router 1.132** - Type-safe routing
- **TanStack Query 5.90** - Server state management
- **Zustand 5.0** - Client state management

### UI Components
- **Shadcn UI** - Accessible component library
- **Radix UI** - Unstyled, accessible primitives
- **TailwindCSS 4.1** - Utility-first CSS
- **Lucide Icons** - Icon library
- **Recharts 3.2** - Data visualization

### Forms & Validation
- **React Hook Form 7.64** - Form management
- **Zod 4.1** - Schema validation
- **@hookform/resolvers** - Form validation integration

### Additional Libraries
- **Axios** - HTTP client
- **date-fns 4.1** - Date utilities
- **jsPDF 3.0** - PDF generation
- **Sonner** - Toast notifications
- **React Table** - Data tables

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm/pnpm/yarn
- Backend API running (see backend README)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd StaffEdge-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   # or
   yarn install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5063
   ```

   For production, create `.env.production`:
   ```env
   VITE_API_BASE_URL=https://your-api-domain.com
   ```

4. **Start development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

   The application will be available at `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/            # Shadcn UI components
│   ├── layout/        # Layout components (Header, Sidebar, etc.)
│   └── reused/        # Shared components
├── features/           # Feature modules
│   ├── auth/          # Authentication
│   ├── dashboard/     # Dashboard
│   ├── users/         # User management
│   ├── leave/         # Leave management
│   ├── attendance/    # Attendance tracking
│   ├── worksheet/     # WorkSheet management
│   ├── tasks/         # Task management
│   ├── ai-assistant/  # AI analysis
│   └── ...
├── routes/            # TanStack Router routes
├── stores/            # Zustand state stores
├── lib/               # Utility functions
├── hooks/             # Custom React hooks
└── utils/             # Helper utilities
```

## 📜 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run knip` - Find unused code

## 🔐 Authentication

The application uses JWT-based authentication. Users must:
1. Sign in with email and password
2. Receive JWT token from backend
3. Token is stored in Zustand store and localStorage
4. Token is included in all API requests via Axios interceptors

## 🎨 Theming

The application supports light and dark themes:
- Theme preference is stored in localStorage
- Automatic system theme detection
- Theme toggle available in header

## 📱 Responsive Design

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🔧 Configuration

### API Configuration

Update `src/utils/BaseURL.ts` or use environment variables:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5063'
```

### Routing

Routes are defined in `src/routes/` using TanStack Router file-based routing.

### State Management

- **Server State**: TanStack Query for API data
- **Client State**: Zustand for UI state (auth, theme, etc.)

## 🚢 Building for Production

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Output**
   - Production build will be in `dist/` directory
   - Static files ready for deployment

3. **Deploy**
   - Deploy `dist/` folder to static hosting:
     - Azure Static Web Apps
     - Netlify
     - Vercel
     - AWS S3 + CloudFront
     - Any static file server

## 🧪 Testing

Currently, the project doesn't include automated tests. Consider adding:
- Unit tests with Vitest
- Component tests with React Testing Library
- E2E tests with Playwright or Cypress

## 🐛 Troubleshooting

### Build Errors
- Ensure all dependencies are installed: `npm install`
- Clear node_modules and reinstall if issues persist
- Check TypeScript errors: `npm run build`

### API Connection Issues
- Verify backend is running
- Check `VITE_API_BASE_URL` in `.env`
- Check CORS configuration in backend

### Routing Issues
- Clear browser cache
- Check route definitions in `src/routes/`
- Verify TanStack Router is properly configured

## 📝 Code Style

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Strict type checking
- Follow React best practices
- Use functional components with hooks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run linting and formatting
5. Submit a pull request

## 📄 License

Licensed under the MIT License

## 👥 Authors

StaffEdge Development Team

## 🔗 Related

- [Backend README](../StaffEdge-server/README.md)
- [Deployment Checklist](../DEPLOYMENT_CHECKLIST.md)
