# BoltBoard - AI-Powered Project Management

A modern project management application with AI-powered insights using MongoDB and Google Gemini API.

## Features

- 📋 **Project Management**: Create and manage projects with custom status columns
- ✅ **Task Management**: Add, edit, and organize tasks within projects
- 🤖 **AI Assistant**: Get AI-powered project summaries and ask questions about your projects
- 🎨 **Modern UI**: Clean, responsive interface built with React and Tailwind CSS

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Lucide React for icons

### Backend
- Node.js with Express
- MongoDB for database
- Google Gemini API for AI features
- TypeScript for type safety

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Google Gemini API key

## Quick Start

### Option 1: Demo Mode (No Database Required) 🚀
```bash
npm install
npm run demo      # Start demo backend
npm run dev       # Start frontend
```
Open http://localhost:5173 - Works immediately with sample data!

### Option 2: MongoDB Atlas (Full Features)
1. Create a free [MongoDB Atlas](https://www.mongodb.com/atlas) account
2. Run `npm run setup` to create environment file
3. Update `server/.env` with your Atlas connection string
4. Run `npm run test:db` to verify connection
5. Start servers with `npm run server` and `npm run dev`

### Option 3: Local MongoDB
1. Install MongoDB locally
2. Create `server/.env` with `MONGODB_URI=mongodb://localhost:27017`
3. Start MongoDB service
4. Run `npm install && npm run test:db`

📖 **Detailed Setup Instructions**: See [SETUP.md](./SETUP.md)

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## API Endpoints

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get a specific project
- `POST /api/projects` - Create a new project
- `PUT /api/projects/:id` - Update a project
- `DELETE /api/projects/:id` - Delete a project

### Tasks
- `GET /api/tasks` - Get all tasks (optionally filtered by project_id)
- `GET /api/tasks/:id` - Get a specific task
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### AI Assistant
- `GET /api/ai/summarize?project_id=:id` - Generate AI summary for a project
- `POST /api/ai/ask` - Ask AI assistant a question

## Database Schema

### Projects Collection
```typescript
{
  _id: ObjectId,
  name: string,
  description: string,
  statuses: string[],
  created_at: Date,
  updated_at: Date
}
```

### Tasks Collection
```typescript
{
  _id: ObjectId,
  project_id: string,
  title: string,
  description: string,
  status: string,
  position: number,
  created_at: Date,
  updated_at: Date
}
```

### AI Summaries Collection
```typescript
{
  _id: ObjectId,
  project_id: string,
  summary_text: string,
  last_updated: Date
}
```

## Development

### Available Scripts

- `npm run dev` - Start frontend development server
- `npm run build` - Build frontend for production
- `npm run server` - Start backend development server
- `npm run server:build` - Build backend for production
- `npm run server:start` - Start production backend server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

### Project Structure

```
├── src/                    # Frontend source code
│   ├── components/         # React components
│   ├── lib/               # API client and utilities
│   └── types/             # TypeScript type definitions
├── server/                # Backend source code
│   ├── lib/               # Database connection
│   ├── models/            # Data models
│   ├── routes/            # API routes
│   └── index.ts           # Server entry point
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details
