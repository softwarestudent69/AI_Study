# StudyFlow AI

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

An intelligent AI-powered study companion that helps students master their courses through interactive chat, resource management, and automatic flashcard generation.

## Features

- **AI-Powered Chat** - Ask questions about your study materials and get intelligent responses
- **Document Upload** - Upload PDF, TXT, DOC, and DOCX files
- **Automatic Flashcard Generation** - Generate study flashcards from your documents with one click
- **Course Management** - Organize materials by course
- **Chat History** - All conversations are saved and context-aware
- **User Authentication** - Secure signup and login
- **Responsive Design** - Works on desktop and mobile

## Tech Stack

**Frontend:**
- React 19 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Lucide React for icons

**Backend:**
- Node.js with Express
- Supabase (PostgreSQL database, authentication, file storage)
- Google Gemini AI for chat and flashcard generation

## Quick Start

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Supabase account
- Google Gemini API key

### Installation

See the [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed setup instructions.

**Quick version:**

1. Set up Supabase project and run database schema
2. Configure environment variables
3. Install and start backend:
```bash
cd server
npm install
npm run dev
```

4. Install and start frontend:
```bash
npm install
npm run dev
```

5. Open http://localhost:5173

## Project Structure

```
StudyFlow AI/
├── server/                  # Backend API
│   ├── config/             # Supabase configuration
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication middleware
│   ├── utils/              # Document parsing utilities
│   └── database/           # SQL schema
├── components/             # React components
├── services/               # API service layer
├── types.ts                # TypeScript type definitions
└── App.tsx                 # Main application component
```

## Key Features Explained

### Document Upload & Processing
Upload PDF, TXT, DOC, or DOCX files. The system automatically:
- Parses the document content
- Stores it in the database
- Makes it available for AI chat context

### AI Chat with Context
The AI assistant:
- Has access to all documents you've uploaded for a course
- Provides accurate answers based on your materials
- Maintains conversation history for context-aware responses
- Falls back to general knowledge when needed

### Flashcard Generation
Click "Make Cards" to automatically generate flashcards:
- Extracts key concepts from your documents
- Creates question-answer pairs
- Saves them for future study sessions
- Flip cards to review answers

## Development

### Backend Development
```bash
cd server
npm run dev  # Starts server with nodemon for hot reload
```

### Frontend Development
```bash
npm run dev  # Starts Vite dev server
```

### Building for Production
```bash
npm run build  # Builds optimized production bundle
```

## Environment Variables

**Frontend (.env.local):**
```env
VITE_API_URL=http://localhost:3001
VITE_GEMINI_API_KEY=your_key_here
```

**Backend (server/.env):**
```env
PORT=3001
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key
GEMINI_API_KEY=your_gemini_key
```

## Security Features

- JWT-based authentication via Supabase
- Row-level security in database
- Secure file storage
- Password hashing
- Protected API routes
- CORS configuration

## API Documentation

See [server/README.md](server/README.md) for detailed API documentation.

## Troubleshooting

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for common issues and solutions.

## Future Enhancements

- Progress tracking and analytics
- Quiz generation
- Spaced repetition for flashcards
- Collaborative study features
- Mobile app
- Voice input
- Export to Anki
- OCR support for images

## License

Graduation Project - Check with your institution for usage guidelines.

## Acknowledgments

- Google Gemini AI for powering the intelligent features
- Supabase for providing the backend infrastructure
- React and Vite teams for excellent development tools
