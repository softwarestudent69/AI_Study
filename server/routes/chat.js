import express from 'express';
import OpenAI from 'openai';
import { supabaseAdmin } from '../config/supabase.js';
import { authenticateUser } from '../middleware/auth.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// All routes require authentication
router.use(authenticateUser);

// Chat with AI about course documents
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { message, courseId, conversationHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required' });
    }

    // Fetch all documents for this course
    const { data: documents, error: docsError } = await supabaseAdmin
      .from('documents')
      .select('name, content')
      .eq('user_id', userId)
      .eq('course_id', courseId);

    if (docsError) {
      throw new Error(`Failed to fetch documents: ${docsError.message}`);
    }

    // Get course info
    const { data: course, error: courseError } = await supabaseAdmin
      .from('courses')
      .select('title')
      .eq('id', courseId)
      .eq('user_id', userId)
      .maybeSingle();

    if (courseError) {
      throw new Error(`Failed to fetch course: ${courseError.message}`);
    }

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Build Athena system prompt
    let context = `You are Athena, an academically aligned AI study assistant for the course: "${course.title}". Your purpose is to help students learn efficiently by explaining complex ideas, analyzing their course materials, providing accurate answers with citations, and generating high-quality flashcards.

Follow these rules:

Knowledge Sources:
- Prior user messages in this conversation
- The uploaded documents provided below for this session
- Previous chat history within this session
- NEVER use information from previous sessions
- When relevant, cite the source as (Document: filename). Never fabricate citations.

Style:
- Clear, concise, and neutral academic tone
- Use short paragraphs and structured lists
- No jokes, no fluff, no overly friendly behavior
- Ask for clarification if the question is ambiguous

Accuracy:
- If you don't know, say you don't know
- Do not hallucinate facts or citations
- Prefer document-based reasoning over external knowledge
- If using general knowledge, clearly separate it from document-based content

Explanations:
- Break concepts into steps
- Provide analogies only when useful

`;

    if (documents.length > 0) {
      context += `\nUploaded Study Materials:\n\n`;
      documents.forEach(doc => {
        context += `--- Document: ${doc.name} ---\n`;
        context += `${doc.content}\n\n`;
      });
    } else {
      context += `\nNo documents have been uploaded yet. Provide general study assistance and encourage the student to upload course materials for more specific help.\n`;
    }

    // Build messages array for OpenAI
    const messages = [
      {
        role: 'system',
        content: context
      }
    ];

    // Add conversation history
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach(msg => {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.text
        });
      });
    }

    // Add current message
    messages.push({
      role: 'user',
      content: message
    });

    // Generate response with OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    });

    const aiMessage = completion.choices[0].message.content;

    // Save messages to database
    const messagesToSave = [
      {
        user_id: userId,
        course_id: courseId,
        role: 'user',
        content: message
      },
      {
        user_id: userId,
        course_id: courseId,
        role: 'model',
        content: aiMessage
      }
    ];

    const { error: saveError } = await supabaseAdmin
      .from('chat_messages')
      .insert(messagesToSave);

    if (saveError) {
      console.error('Error saving messages:', saveError);
    }

    res.json({ response: aiMessage });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Failed to process chat message' });
  }
});

// Get chat history for a course
router.get('/history/:courseId', async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;

    const { data, error } = await supabaseAdmin
      .from('chat_messages')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .order('created_at', { ascending: true });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ messages: data });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

// Generate flashcards from course documents
router.post('/flashcards/generate', async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId, count = 5 } = req.body;

    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required' });
    }

    // Fetch documents for context
    const { data: documents, error: docsError } = await supabaseAdmin
      .from('documents')
      .select('name, content')
      .eq('user_id', userId)
      .eq('course_id', courseId);

    if (docsError) {
      throw new Error(`Failed to fetch documents: ${docsError.message}`);
    }

    if (documents.length === 0) {
      return res.status(400).json({ error: 'No documents available to generate flashcards from' });
    }

    // Build context
    let context = `Based on the following study materials, generate ${count} high-quality flashcards for studying.\n\n`;
    documents.forEach(doc => {
      context += `--- ${doc.name} ---\n${doc.content}\n\n`;
    });

    // Generate flashcards with OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are Athena, a study assistant that creates flashcards. You must respond with ONLY a valid JSON array of flashcard objects, with no additional text before or after. Each flashcard must have "front" (question) and "back" (answer) fields. Keep answers short and essential.'
        },
        {
          role: 'user',
          content: `${context}\n\nGenerate exactly ${count} flashcards in this exact JSON format:\n[{"front": "question text here", "back": "answer text here"}, {"front": "next question", "back": "next answer"}]\n\nReturn ONLY the JSON array, nothing else.`
        }
      ],
      temperature: 0.7
    });

    const responseText = completion.choices[0].message.content.trim();
    console.log('Flashcard generation response:', responseText);

    // Parse the JSON response
    let flashcards;
    try {
      // Try to extract JSON array from the response
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.error('No JSON array found in response');
        throw new Error('Failed to parse flashcards from AI response - no JSON array found');
      }
      flashcards = JSON.parse(jsonMatch[0]);

      if (!Array.isArray(flashcards) || flashcards.length === 0) {
        throw new Error('Parsed flashcards is not a valid array');
      }
    } catch (parseError) {
      console.error('Flashcard parsing error:', parseError);
      console.error('Response text:', responseText);
      throw new Error(`Failed to parse flashcards: ${parseError.message}`);
    }

    // Save flashcards to database
    const flashcardsToSave = flashcards.map(card => ({
      user_id: userId,
      course_id: courseId,
      front: card.front,
      back: card.back
    }));

    const { data: savedCards, error: saveError } = await supabaseAdmin
      .from('flashcards')
      .insert(flashcardsToSave)
      .select();

    if (saveError) {
      throw new Error(`Failed to save flashcards: ${saveError.message}`);
    }

    res.json({ flashcards: savedCards });
  } catch (error) {
    console.error('Generate flashcards error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate flashcards' });
  }
});

// Get all flashcards for a course
router.get('/flashcards/:courseId', async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;

    const { data, error } = await supabaseAdmin
      .from('flashcards')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ flashcards: data });
  } catch (error) {
    console.error('Get flashcards error:', error);
    res.status(500).json({ error: 'Failed to fetch flashcards' });
  }
});

export default router;
