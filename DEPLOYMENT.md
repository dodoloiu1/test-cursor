# 🚀 Deployment Guide

## Vercel Deployment (Recommended)

### Option 1: Vercel CLI (Local)
```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

### Option 2: GitHub + Vercel Integration
1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will automatically detect it's a Vite project
6. Deploy with default settings

### Option 3: Manual Upload
1. Build the project: `npm run build`
2. Upload the `dist/` folder to Vercel
3. Configure as a Single Page Application

## Other Deployment Platforms

### Netlify
```bash
# Build the project
npm run build

# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

### GitHub Pages
1. Add to `package.json`:
```json
"homepage": "https://yourusername.github.io/timetable-generator"
```

2. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

3. Add deploy script:
```json
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```

4. Deploy:
```bash
npm run deploy
```

### Surge.sh
```bash
# Build the project
npm run build

# Install Surge
npm install -g surge

# Deploy
cd dist
surge
```

### Firebase Hosting
```bash
# Build the project
npm run build

# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init hosting

# Deploy
firebase deploy
```

## Vercel Configuration

The project includes `vercel.json` with optimal settings:
- SPA routing support
- Static file optimization
- Build command configuration

## Environment Variables

No environment variables are required - the application runs entirely client-side.

## Build Output

The build generates:
- `dist/index.html` - Main HTML file
- `dist/assets/` - Optimized JS, CSS, and assets
- Total bundle size: ~196KB (58KB gzipped)

## Performance Optimizations

- ✅ Code splitting with Vite
- ✅ Tree shaking for minimal bundle size
- ✅ CSS optimization with TailwindCSS
- ✅ Asset optimization
- ✅ Modern ES modules

## Domain Configuration

After deployment, the application will be available at:
- Vercel: `https://your-project.vercel.app`
- Custom domain can be configured in platform settings

## Troubleshooting

### Build Issues
- Ensure Node.js 16+ is installed
- Clear `node_modules` and reinstall if needed
- Check TypeScript errors with `npm run build`

### Runtime Issues
- Application runs entirely in browser
- No server-side configuration needed
- Works with any static hosting provider

## Production Checklist

- [x] TypeScript compilation successful
- [x] Build optimization complete
- [x] Responsive design tested
- [x] Algorithm performance verified
- [x] Teacher availability constraints enforced
- [x] Real-time updates working
- [x] Cross-browser compatibility
- [x] Mobile-friendly interface