# StudyFlow AI - Complete Setup Guide

This guide will walk you through setting up both the backend and frontend of your graduation project.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- A Supabase account (free tier works)
- A Google Gemini API key

## Step 1: Set Up Supabase

### 1.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - Project name: "studyflow-ai" (or any name)
   - Database password: (choose a strong password)
   - Region: (choose closest to you)
4. Wait for the project to be created (~2 minutes)

### 1.2 Set Up the Database Schema

1. In your Supabase dashboard, go to the **SQL Editor** (left sidebar)
2. Open the file `server/database/schema.sql` in your project
3. Copy all the SQL code
4. Paste it into the Supabase SQL Editor
5. Click **Run** to execute the schema

This will create all the necessary tables:
- `courses` - Store user courses
- `documents` - Store uploaded documents metadata and content
- `chat_messages` - Store chat history
- `flashcards` - Store generated flashcards

### 1.3 Set Up Storage Bucket

1. In Supabase dashboard, go to **Storage** (left sidebar)
2. Click **New bucket**
3. Name it: `documents`
4. Make it **Public** (check the public bucket option)
5. Click **Create bucket**

### 1.4 Get Your API Keys

1. Go to **Project Settings** (gear icon in bottom left)
2. Click **API** in the sidebar
3. Copy these values (you'll need them soon):
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - Keep this secret!

## Step 2: Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click **Get API Key**
3. Create a new API key (or use existing one)
4. Copy the API key

## Step 3: Set Up the Backend

### 3.1 Install Backend Dependencies

```bash
cd "Projects/Graduation Project/server"
npm install
```

### 3.2 Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Open `.env` and fill in your credentials:
```env
PORT=3001
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_KEY=your-service-role-key-here
GEMINI_API_KEY=your-gemini-api-key-here
```

### 3.3 Start the Backend Server

```bash
npm run dev
```

You should see: `Server running on port 3001`

Test it by visiting: http://localhost:3001/health
You should see: `{"status":"ok","message":"StudyFlow AI server is running"}`

## Step 4: Set Up the Frontend

### 4.1 Install Frontend Dependencies

Open a new terminal (keep the backend running):

```bash
cd "Projects/Graduation Project"
npm install
```

### 4.2 Configure Frontend Environment

1. Copy the example file:
```bash
cp .env.example .env.local
```

2. Open `.env.local` and set:
```env
VITE_API_URL=http://localhost:3001
VITE_GEMINI_API_KEY=your-gemini-api-key-here
```

### 4.3 Start the Frontend

```bash
npm run dev
```

You should see something like:
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Step 5: Test Your Application

1. Open your browser to http://localhost:5173
2. You should see the StudyFlow AI landing page
3. Click **Get Started** to create an account
4. Fill in your details:
   - Full Name: Your name
   - Email: your-email@example.com
   - Password: (minimum 6 characters)
5. Click **Sign Up**

### Testing the Features:

1. **Create a Course:**
   - On the dashboard, click "Create New Course"
   - Enter a course name (e.g., "Biology 101")
   - Click "Create"

2. **Start Studying:**
   - Click "Start Studying" button
   - You'll see the study interface with three panels

3. **Upload Documents:**
   - In the left panel, click the upload area
   - Upload a PDF, TXT, DOC, or DOCX file
   - Wait for upload to complete

4. **Chat with AI:**
   - In the middle panel, type a question about your document
   - Example: "What are the main topics covered in this document?"
   - Press Enter or click Send
   - The AI will respond based on your uploaded content

5. **Generate Flashcards:**
   - In the right panel, click "Make Cards"
   - Wait for flashcards to be generated
   - Click on any flashcard to flip it
   - Flashcards are automatically generated from your documents

## Architecture Overview

### Backend (server/)
- **Node.js + Express** - REST API server
- **Supabase** - Database, authentication, and file storage
- **Google Gemini AI** - Powers the chat and flashcard generation

### Frontend (root directory)
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling (via inline classes)

### Key Features Implemented:

✅ User authentication (signup/login/logout)
✅ Course management (create, view, delete)
✅ Document upload (PDF, TXT, DOC, DOCX)
✅ Document parsing and content extraction
✅ AI chat powered by Gemini with document context
✅ Chat history persistence
✅ Automatic flashcard generation from documents
✅ Flashcard management
✅ Row-level security (users can only access their own data)

## Troubleshooting

### Backend Issues:

**Error: "Missing Supabase environment variables"**
- Make sure your `.env` file in the `server/` directory has all required variables
- Double-check that the values are correct (no extra spaces)

**Error: "Failed to connect to Supabase"**
- Verify your Supabase URL and keys are correct
- Make sure your Supabase project is active

**Error: "Storage upload failed"**
- Make sure you created the `documents` bucket in Supabase Storage
- Verify the bucket is set to **public**

### Frontend Issues:

**Error: "Failed to fetch courses"**
- Make sure the backend server is running on port 3001
- Check that `VITE_API_URL` in `.env.local` is set correctly
- Try logging out and logging back in

**Document upload fails:**
- Check backend server logs for errors
- Verify file size is under 10MB
- Make sure file type is PDF, TXT, DOC, or DOCX

**AI chat not working:**
- Verify your Gemini API key is correct
- Check that you've uploaded at least one document
- Look at backend server console for error messages

### Database Issues:

**Error: "relation does not exist"**
- You may have missed running the schema SQL
- Go to Supabase SQL Editor and run `server/database/schema.sql` again

**Authentication errors:**
- Supabase Auth is enabled by default
- Make sure you're using a valid email format
- Password must be at least 6 characters

## Next Steps / Future Enhancements

Consider adding these features for an even better project:

1. **Progress Tracking** - Update course progress based on chat activity
2. **Quiz Generation** - Generate multiple-choice quizzes from documents
3. **Study Sessions** - Track time spent studying each course
4. **Collaborative Study** - Share courses and flashcards with classmates
5. **Mobile App** - Build a React Native version
6. **OCR Support** - Extract text from images in PDFs
7. **Voice Input** - Add speech-to-text for questions
8. **Spaced Repetition** - Implement SRS algorithm for flashcards
9. **Export Features** - Export flashcards to Anki format
10. **Analytics Dashboard** - Show study statistics and insights

## API Endpoints Reference

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/course/:courseId` - Get course documents
- `DELETE /api/documents/:id` - Delete document

### Chat & Flashcards
- `POST /api/chat` - Send message to AI
- `GET /api/chat/history/:courseId` - Get chat history
- `POST /api/chat/flashcards/generate` - Generate flashcards
- `GET /api/chat/flashcards/:courseId` - Get flashcards

## Support

For questions or issues:
1. Check the console logs (browser and server)
2. Review Supabase dashboard for database/storage issues
3. Verify all environment variables are set correctly

## License

This is a graduation project. Make sure to follow your institution's guidelines for code sharing and attribution.
