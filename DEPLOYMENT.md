# Frontend Deployment Guide

## Pre-Deployment Checklist

- [x] Remove all Clerk dependencies and code
- [x] Production build configuration optimized
- [x] Environment variables configured
- [x] Console statements removed/guarded for production
- [x] Build successful without errors

## Environment Variables

### Development (`.env`)
```env
VITE_API_BASE_URL=http://localhost:5063/api/
```

### Production (`.env.production`)
```env
VITE_API_BASE_URL=https://your-api-domain.com/api/
```

**Important:** Replace `https://your-api-domain.com/api/` with your actual production API URL before building.

## Build Commands

### Development Build
```bash
npm run dev
# or
pnpm dev
```

### Production Build
```bash
npm run build
# or
pnpm build
```

The production build will be output to the `dist/` directory.

## Build Optimizations

The build is configured with:
- ✅ Code splitting for better caching
- ✅ Console statements automatically removed in production
- ✅ Minification enabled
- ✅ Source maps disabled for smaller builds
- ✅ Manual chunk splitting for vendor libraries

## Deployment Options

### Azure Static Web Apps

1. **Build Command**: `npm run build`
2. **App Location**: `./`
3. **Output Location**: `dist`
4. **API Location**: (if using Azure Functions)

**Configuration** (`staticwebapp.config.json`):
```json
{
  "navigationFallback": {
    "rewrite": "/index.html"
  },
  "routes": [
    {
      "route": "/*",
      "headers": {
        "cache-control": "public, max-age=31536000, immutable"
      }
    }
  ]
}
```

### Netlify

1. **Build Command**: `npm run build`
2. **Publish Directory**: `dist`
3. **Environment Variables**: Set `VITE_API_BASE_URL` in Netlify dashboard

**Configuration** (`netlify.toml`):
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Vercel

1. **Build Command**: `npm run build`
2. **Output Directory**: `dist`
3. **Environment Variables**: Set `VITE_API_BASE_URL` in Vercel dashboard

**Configuration** (`vercel.json`):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### AWS S3 + CloudFront

1. Build the project: `npm run build`
2. Upload `dist/` contents to S3 bucket
3. Configure CloudFront distribution
4. Set up environment variables in CloudFront or use build-time variables

### Traditional Web Server (Nginx, Apache, IIS)

1. Build the project: `npm run build`
2. Copy `dist/` contents to web server root
3. Configure server to serve `index.html` for all routes (SPA routing)

**Nginx Example**:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/staffedge-frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## Post-Deployment Steps

1. **Verify API Connection**
   - Check that `VITE_API_BASE_URL` points to production API
   - Test authentication flow
   - Verify API calls are working

2. **Test Critical Features**
   - User authentication
   - Data fetching
   - Form submissions
   - File uploads
   - Routing and navigation

3. **Monitor Performance**
   - Check bundle sizes
   - Monitor load times
   - Check for console errors
   - Verify caching is working

4. **Security Checks**
   - Ensure HTTPS is enabled
   - Verify CORS is configured correctly on backend
   - Check that sensitive data is not exposed in client code

## Troubleshooting

### Build Fails
- Check Node.js version (requires 18+)
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check for TypeScript errors: `npm run build` will show them

### API Connection Issues
- Verify `VITE_API_BASE_URL` is set correctly
- Check CORS configuration on backend
- Verify backend is running and accessible

### Routing Issues (404 on refresh)
- Ensure server is configured to serve `index.html` for all routes
- Check SPA routing configuration in deployment platform

### Environment Variables Not Working
- Remember: Vite environment variables must start with `VITE_`
- Rebuild after changing environment variables
- Check that production build uses `.env.production`

## Performance Tips

1. **Enable Compression**: Configure gzip/brotli compression on your server
2. **CDN**: Use a CDN for static assets
3. **Caching**: Set appropriate cache headers for static assets
4. **Code Splitting**: Already configured in `vite.config.ts`
5. **Lazy Loading**: Consider lazy loading routes for better initial load time

## Support

For issues or questions, refer to:
- [Vite Documentation](https://vitejs.dev/)
- [TanStack Router Documentation](https://tanstack.com/router)
- [Backend README](../StaffEdge-server/README.md)
