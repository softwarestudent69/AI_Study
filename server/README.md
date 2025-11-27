# StudyFlow AI - Backend Server

Node.js + Express backend server for StudyFlow AI with Supabase integration.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your API keys
3. Go to SQL Editor and run the schema from `database/schema.sql`
4. Go to Storage and create a bucket named `documents` with public access

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your credentials:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `SUPABASE_SERVICE_KEY`: Your Supabase service role key
- `GEMINI_API_KEY`: Your Google Gemini API key

### 4. Run the Server

Development mode with auto-reload:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on http://localhost:3001

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Get all user courses
- `GET /api/courses/:id` - Get specific course
- `POST /api/courses` - Create new course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Documents
- `POST /api/documents/upload` - Upload document (multipart/form-data)
- `GET /api/documents/course/:courseId` - Get documents for course
- `GET /api/documents/:id` - Get specific document with content
- `DELETE /api/documents/:id` - Delete document

### Chat & AI
- `POST /api/chat` - Send message to AI
- `GET /api/chat/history/:courseId` - Get chat history
- `POST /api/chat/flashcards/generate` - Generate flashcards from documents
- `GET /api/chat/flashcards/:courseId` - Get flashcards for course

## Project Structure

```
server/
├── config/
│   └── supabase.js          # Supabase client configuration
├── middleware/
│   └── auth.js              # Authentication middleware
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── courses.js           # Course management routes
│   ├── documents.js         # Document upload/management routes
│   └── chat.js              # AI chat and flashcard routes
├── utils/
│   └── documentParser.js    # Document parsing utilities
├── database/
│   └── schema.sql           # Database schema
├── uploads/                 # Temporary upload directory
├── .env                     # Environment variables (create this)
├── .env.example            # Environment variables template
├── index.js                # Server entry point
└── package.json            # Dependencies
```

## Features

- User authentication with Supabase Auth
- Course creation and management
- Document upload (PDF, TXT, DOC, DOCX)
- Document parsing and text extraction
- AI-powered chat using Google Gemini
- Context-aware responses based on uploaded documents
- Automatic flashcard generation
- Chat history persistence
- Row-level security with Supabase RLS

## Security Notes

- All routes except auth require JWT authentication
- Files are stored securely in Supabase Storage
- Row Level Security ensures users can only access their own data
- File upload size limited to 10MB
- Only supported file types are allowed
