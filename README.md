# Pixsta - AI Image Editor

A production-ready AI-powered image editing web application built with Next.js, NestJS, Fabric.js, and PostgreSQL.

## Features

### Core Editing Tools
- **Image Upload**: Drag & drop or click to upload images
- **Canvas Editor**: Full-featured canvas with Fabric.js
- **Basic Tools**: Crop, resize, rotate, flip
- **Text & Shapes**: Add text, rectangles, circles, triangles
- **Layers**: Object layering and ordering
- **Undo/Redo**: Full history support
- **Export**: PNG and JPG export with quality control

### AI Features
- **Background Remover**: One-click background removal
- **Image Upscaling**: AI-powered image enhancement (2x-4x)
- **Generative Fill**: Select area + prompt for AI fill
- **Image Expansion**: Outpainting to extend image boundaries

### Project Management
- **Authentication**: JWT-based auth system
- **Project Save/Load**: Save and load your editing sessions
- **Cloud Storage**: S3 or Cloudinary integration

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Fabric.js
- Zustand (State Management)
- Axios (API Client)

### Backend
- NestJS
- Drizzle ORM
- PostgreSQL
- JWT Authentication
- AWS S3 / Cloudinary

## Project Structure

```
pixsta/
├── frontend/                 # Next.js Frontend
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   │   ├── editor/       # Canvas editor page
│   │   │   ├── auth/         # Auth pages
│   │   │   └── dashboard/    # User dashboard
│   │   ├── components/      # React components
│   │   │   ├── canvas/      # Canvas editor components
│   │   │   ├── tools/        # Tool components
│   │   │   └── ui/           # UI components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # API client & utilities
│   │   ├── store/            # Zustand stores
│   │   └── types/            # TypeScript types
│   └── package.json
│
├── backend/                  # NestJS Backend
│   ├── src/
│   │   ├── auth/             # Authentication module
│   │   │   ├── strategies/   # Passport strategies
│   │   │   ├── guards/       # Auth guards
│   │   │   └── dto/          # Data transfer objects
│   │   ├── users/           # User management
│   │   ├── projects/        # Project management
│   │   ├── upload/           # File upload (S3/Cloudinary)
│   │   ├── ai/               # AI features
│   │   ├── database/         # Drizzle ORM setup
│   │   └── common/           # Shared utilities
│   ├── drizzle/              # Database migrations
│   └── package.json
│
├── README.md
└── DEVELOPMENT.md            # This file
```

## Development Plan

### Phase 1: Foundation (Week 1-2)
**Goal**: Get the editor working with basic tools

- [x] Project setup (Next.js + NestJS)
- [x] Database schema design
- [x] Basic canvas editor with Fabric.js
- [x] Image upload functionality
- [x] Basic tools (select, text, shapes)
- [x] Undo/redo system

### Phase 2: Authentication & Projects (Week 3-4)
**Goal**: User accounts and project persistence

- [x] JWT authentication system
- [x] User registration/login
- [x] Project CRUD operations
- [x] Save/load canvas state
- [x] Dashboard page
- [ ] Thumbnail generation

### Phase 3: Advanced Tools (Week 5-6)
**Goal**: Professional editing features

- [ ] Crop tool with aspect ratio presets
- [ ] Resize with dimension constraints
- [ ] Rotation with angle snapping
- [ ] Flip horizontal/vertical
- [ ] Layer management UI
- [ ] Color picker
- [ ] Brush size/opacity controls

### Phase 4: AI Integration (Week 7-8)
**Goal**: Add AI-powered features

- [x] Background remover (remove.bg API)
- [x] Image upscaling (Upscayl API)
- [ ] Generative fill (OpenAI API)
- [ ] Image expansion/outpainting
- [ ] AI prompt interface

### Phase 5: Polish & Production (Week 9-10)
**Goal**: Make it production-ready

- [ ] Loading states and skeletons
- [ ] Error handling
- [ ] Mobile responsive design
- [ ] Performance optimization
- [ ] SEO optimization
- [ ] Deployment configuration

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your database credentials

# Generate database migrations
npm run db:generate

# Run migrations
npm run db:migrate

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

### AI Service Setup

For AI features, you need to configure at least one AI provider:

**Remove.bg**
1. Sign up at https://www.remove.bg/
2. Get your API key
3. Add `REMOVE_BG_API_KEY` to backend .env

**OpenAI** (for generative fill)
1. Get API key from https://platform.openai.com/
2. Add `OPENAI_API_KEY` to backend .env

**Upscayl** (self-hosted or cloud)
1. Deploy Upscayl or use a hosted version
2. Add `UPSCAYL_API_URL` to backend .env

## API Endpoints

### Authentication
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login
GET  /api/auth/profile - Get current user profile
POST /api/auth/logout - Logout
```

### Projects
```
GET    /api/projects - List user projects
GET    /api/projects/:id - Get project by ID
POST   /api/projects - Create new project
PUT    /api/projects/:id - Update project
DELETE /api/projects/:id - Delete project
```

### Upload
```
POST /api/upload/image - Upload image file
```

### AI
```
POST /api/ai/remove-background - Remove image background
POST /api/ai/upscale - Upscale image
POST /api/ai/generative-fill - AI generative fill
POST /api/ai/outpaint - Expand image
```

## Deployment

### Docker (Recommended)

```dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npm", "run", "start:prod"]
```

### Cloud Platforms

**Vercel** (Frontend)
```bash
cd frontend
vercel
```

**Railway/Render** (Backend)
- Connect your GitHub repo
- Set environment variables
- Deploy

**Supabase/Neon** (PostgreSQL)
- Create PostgreSQL database
- Get connection string
- Add to backend environment

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# S3 or Cloudinary
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=...

# AI APIs
REMOVE_BG_API_KEY=...
OPENAI_API_KEY=...
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Best Practices

### Security
- Always validate input data (Zod schemas)
- Use parameterized queries (Drizzle ORM)
- Sanitize user uploads
- Implement rate limiting
- Use HTTPS in production

### Performance
- Lazy load images
- Optimize canvas operations
- Use Web Workers for heavy processing
- Implement image compression
- Cache API responses

### Error Handling
- Use try-catch in services
- Return proper HTTP status codes
- Log errors with context
- Show user-friendly error messages

### Code Quality
- Follow TypeScript strict mode
- Use ESLint and Prettier
- Write unit tests for services
- Document API endpoints

## License

MIT
