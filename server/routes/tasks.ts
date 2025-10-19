import express from 'express';
import { connectToDatabase } from '../lib/mongodb';
import { taskToResponse } from '../models/Project';
import { ObjectId } from 'mongodb';

const router = express.Router();

// GET /api/tasks - Get all tasks (optionally filtered by project_id)
router.get('/', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const { project_id } = req.query;

    let query: any = {};
    if (project_id) {
      query.project_id = project_id;
    }

    const tasks = await db.collection('tasks')
      .find(query)
      .sort({ position: 1 })
      .toArray();

    res.json(tasks.map(taskToResponse));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/:id - Get a specific task
router.get('/:id', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const taskId = req.params.id;

    if (!ObjectId.isValid(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const task = await db.collection('tasks').findOne({ _id: new ObjectId(taskId) });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(taskToResponse(task));
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// POST /api/tasks - Create a new task
router.post('/', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const { project_id, title, description, status, position } = req.body;

    if (!project_id || !title) {
      return res.status(400).json({ error: 'project_id and title are required' });
    }

    // Verify project exists
    if (!ObjectId.isValid(project_id)) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }

    const project = await db.collection('projects').findOne({ _id: new ObjectId(project_id) });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const task = {
      project_id,
      title,
      description: description || '',
      status: status || 'To Do',
      position: position || 0,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await db.collection('tasks').insertOne(task);
    const createdTask = await db.collection('tasks').findOne({ _id: result.insertedId });

    res.status(201).json(taskToResponse(createdTask));
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT /api/tasks/:id - Update a task
router.put('/:id', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const taskId = req.params.id;
    const { title, description, status, position } = req.body;

    if (!ObjectId.isValid(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const updateData: any = {
      updated_at: new Date(),
    };

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (position !== undefined) updateData.position = position;

    const result = await db.collection('tasks').updateOne(
      { _id: new ObjectId(taskId) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updatedTask = await db.collection('tasks').findOne({ _id: new ObjectId(taskId) });
    res.json(taskToResponse(updatedTask));
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const taskId = req.params.id;

    if (!ObjectId.isValid(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const result = await db.collection('tasks').deleteOne({ _id: new ObjectId(taskId) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
