import express from 'express';
import { connectToDatabase } from '../lib/mongodb';
import { projectToResponse, Project } from '../models/Project';
import { ObjectId } from 'mongodb';

const router = express.Router();

// GET /api/projects - Get all projects
router.get('/', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const projects = await db.collection('projects').find({}).toArray();
    
    const projectsWithTaskCounts = await Promise.all(
      projects.map(async (project) => {
        const taskCount = await db.collection('tasks').countDocuments({ project_id: project._id.toString() });
        return {
          ...projectToResponse(project),
          taskCount
        };
      })
    );

    res.json(projectsWithTaskCounts);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id - Get a specific project
router.get('/:id', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const projectId = req.params.id;
    
    if (!ObjectId.isValid(projectId)) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }

    const project = await db.collection('projects').findOne({ _id: new ObjectId(projectId) });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Get tasks for this project
    const tasks = await db.collection('tasks')
      .find({ project_id: projectId })
      .sort({ position: 1 })
      .toArray();

    const projectWithTasks = {
      ...projectToResponse(project),
      tasks: tasks.map(task => ({
        id: task._id.toString(),
        project_id: task.project_id,
        title: task.title,
        description: task.description,
        status: task.status,
        position: task.position,
        created_at: task.created_at,
        updated_at: task.updated_at,
      }))
    };

    res.json(projectWithTasks);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// POST /api/projects - Create a new project
router.post('/', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const { name, description, statuses } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const project: Project = {
      name,
      description: description || '',
      statuses: statuses || ['To Do', 'In Progress', 'Done'],
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await db.collection('projects').insertOne(project);
    const createdProject = await db.collection('projects').findOne({ _id: result.insertedId });

    res.status(201).json(projectToResponse(createdProject));
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// PUT /api/projects/:id - Update a project
router.put('/:id', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const projectId = req.params.id;
    const { name, description, statuses } = req.body;

    if (!ObjectId.isValid(projectId)) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }

    const updateData: any = {
      updated_at: new Date(),
    };

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (statuses !== undefined) updateData.statuses = statuses;

    const result = await db.collection('projects').updateOne(
      { _id: new ObjectId(projectId) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const updatedProject = await db.collection('projects').findOne({ _id: new ObjectId(projectId) });
    res.json(projectToResponse(updatedProject));
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// DELETE /api/projects/:id - Delete a project
router.delete('/:id', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const projectId = req.params.id;

    if (!ObjectId.isValid(projectId)) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }

    // Delete all tasks associated with this project
    await db.collection('tasks').deleteMany({ project_id: projectId });
    
    // Delete AI summaries for this project
    await db.collection('ai_summaries').deleteMany({ project_id: projectId });

    // Delete the project
    const result = await db.collection('projects').deleteOne({ _id: new ObjectId(projectId) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export default router;
