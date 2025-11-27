import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateUser);

// Get all courses for a user
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabaseAdmin
      .from('courses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ courses: data });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// Get a specific course
router.get('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const courseId = req.params.id;

    const { data, error } = await supabaseAdmin
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .eq('user_id', userId)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course: data });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

// Create a new course
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, color } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Course title is required' });
    }

    const { data, error } = await supabaseAdmin
      .from('courses')
      .insert({
        user_id: userId,
        title,
        color: color || '#3B82F6',
        progress: 0
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ course: data });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// Update a course
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const courseId = req.params.id;
    const { title, color, progress } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (color !== undefined) updateData.color = color;
    if (progress !== undefined) updateData.progress = progress;

    const { data, error } = await supabaseAdmin
      .from('courses')
      .update(updateData)
      .eq('id', courseId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ course: data });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete a course
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const courseId = req.params.id;

    const { error } = await supabaseAdmin
      .from('courses')
      .delete()
      .eq('id', courseId)
      .eq('user_id', userId);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

export default router;
