import express from 'express';
import multer from 'multer';
import { supabase, supabaseAdmin } from '../config/supabase.js';
import { authenticateUser } from '../middleware/auth.js';
import { parseDocument, getFileExtension } from '../utils/documentParser.js';
import fs from 'fs/promises';
import path from 'path';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, TXT, DOC, and DOCX files are allowed.'));
    }
  }
});

// All routes require authentication
router.use(authenticateUser);

// Upload a document
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required' });
    }

    const file = req.file;
    const fileExt = getFileExtension(file.originalname);
    const fileName = `${userId}/${courseId}/${Date.now()}_${file.originalname}`;

    // Parse document content
    const content = await parseDocument(file.path, fileExt);

    // Upload file to Supabase Storage
    const fileBuffer = await fs.readFile(file.path);
    const { data: storageData, error: storageError } = await supabase.storage
      .from('documents')
      .upload(fileName, fileBuffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (storageError) {
      throw new Error(`Storage upload failed: ${storageError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(fileName);

    // Save document metadata and content to database
    const { data: dbData, error: dbError } = await supabaseAdmin
      .from('documents')
      .insert({
        user_id: userId,
        course_id: courseId,
        name: file.originalname,
        type: fileExt,
        storage_path: fileName,
        url: publicUrl,
        content: content,
        size: file.size
      })
      .select()
      .single();

    if (dbError) {
      throw new Error(`Database insert failed: ${dbError.message}`);
    }

    // Clean up temporary file
    await fs.unlink(file.path);

    res.status(201).json({ document: dbData });
  } catch (error) {
    console.error('Upload error:', error);
    // Clean up temp file on error
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    res.status(500).json({ error: error.message || 'Failed to upload document' });
  }
});

// Get all documents for a course
router.get('/course/:courseId', async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;

    const { data, error } = await supabaseAdmin
      .from('documents')
      .select('id, name, type, url, size, created_at')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ documents: data });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Get a specific document with content
router.get('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from('documents')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ document: data });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: 'Failed to fetch document' });
  }
});

// Delete a document
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Get document info first
    const { data: doc, error: fetchError } = await supabaseAdmin
      .from('documents')
      .select('storage_path')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('documents')
      .remove([doc.storage_path]);

    if (storageError) {
      console.error('Storage delete error:', storageError);
    }

    // Delete from database
    const { error: dbError } = await supabaseAdmin
      .from('documents')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (dbError) {
      return res.status(400).json({ error: dbError.message });
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

export default router;
