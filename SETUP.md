# BoltBoard Setup Guide

## Quick Start with MongoDB Atlas (Recommended)

### 1. Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (choose the free tier)
4. Create a database user with read/write permissions
5. Get your connection string

### 2. Configure Environment
Create a file `server/.env` with:

```env
# MongoDB Configuration (Replace with your Atlas connection string)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB=boltboard

# Google Gemini API (Already configured)
GEMINI_API_KEY=AIzaSyAmlnsmlHPkP8C0swbLuWMFGr86eAR8x50

# Server Configuration
PORT=3001
```

### 3. Install and Run
```bash
# Install dependencies
npm install

# Test database connection
npm run test:db

# Start development servers
npm run server    # Backend
npm run dev       # Frontend
```

## Alternative: Local MongoDB Setup

### 1. Install MongoDB Locally
- **Windows**: Download from [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- **macOS**: `brew install mongodb-community`
- **Linux**: Follow [MongoDB Installation Guide](https://docs.mongodb.com/manual/installation/)

### 2. Start MongoDB Service
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
mongod --dbpath /path/to/your/data/directory
```

### 3. Configure Environment
Create `server/.env` with:
```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=boltboard
GEMINI_API_KEY=AIzaSyAmlnsmlHPkP8C0swbLuWMFGr86eAR8x50
PORT=3001
```

## Troubleshooting

### Database Connection Issues
1. **MongoDB not running**: Start MongoDB service
2. **Wrong connection string**: Check your MONGODB_URI in `.env`
3. **Network issues**: Check firewall settings
4. **Atlas connection**: Ensure IP is whitelisted in Atlas

### API Connection Issues
1. **Backend not running**: Run `npm run server`
2. **Wrong API URL**: Check `VITE_API_URL` in frontend `.env`
3. **CORS issues**: Backend has CORS enabled for all origins

### AI Features Not Working
1. **API key issues**: Check GEMINI_API_KEY in server `.env`
2. **Network issues**: Ensure internet connection
3. **Rate limits**: Google Gemini has usage limits

## Development Commands

```bash
# Test database connection
npm run test:db

# Start backend server
npm run server

# Start frontend server
npm run dev

# Build for production
npm run build
npm run server:build

# Run production servers
npm run server:start
npm run preview
```

## Project Structure

```
├── src/                    # Frontend (React + Vite)
├── server/                 # Backend (Express + MongoDB)
│   ├── lib/               # Database connection
│   ├── models/            # Data models
│   ├── routes/            # API endpoints
│   └── .env               # Environment variables
└── README.md              # Main documentation
```

## Next Steps

1. Set up MongoDB (Atlas recommended)
2. Create `server/.env` file
3. Run `npm run test:db` to verify connection
4. Start development servers
5. Open http://localhost:5173 in your browser

The application will automatically create the required database collections when you first use it!
