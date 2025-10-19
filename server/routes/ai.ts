import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { connectToDatabase } from '../lib/mongodb';
import { ObjectId } from 'mongodb';

const router = express.Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyAmlnsmlHPkP8C0swbLuWMFGr86eAR8x50';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// GET /api/ai/summarize - Generate AI summary for a project
router.get('/summarize', async (req, res) => {
  try {
    const { project_id } = req.query;

    if (!project_id) {
      return res.status(400).json({ error: 'project_id is required' });
    }

    const db = await connectToDatabase();

    // Check for cached summary
    const cachedSummary = await db.collection('ai_summaries').findOne({ project_id });
    
    if (cachedSummary) {
      const cacheAge = Date.now() - new Date(cachedSummary.last_updated).getTime();
      if (cacheAge < 5 * 60 * 1000) { // 5 minutes cache
        return res.json({
          summary: cachedSummary.summary_text,
          cached: true,
        });
      }
    }

    // Get project with tasks
    const project = await db.collection('projects').findOne({ _id: new ObjectId(project_id as string) });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const tasks = await db.collection('tasks')
      .find({ project_id })
      .sort({ position: 1 })
      .toArray();

    const projectWithTasks = {
      ...project,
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

    const summary = await generateSummary(projectWithTasks);

    // Cache the summary
    await db.collection('ai_summaries').replaceOne(
      { project_id },
      {
        project_id,
        summary_text: summary,
        last_updated: new Date(),
      },
      { upsert: true }
    );

    res.json({
      summary,
      cached: false,
    });
  } catch (error) {
    console.error('Error generating summary:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

// POST /api/ai/ask - Ask AI assistant a question
router.post('/ask', async (req, res) => {
  try {
    const { question, project_id } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'question is required' });
    }

    const db = await connectToDatabase();
    let context = '';

    if (project_id) {
      // Get specific project context
      const project = await db.collection('projects').findOne({ _id: new ObjectId(project_id) });
      
      if (project) {
        const tasks = await db.collection('tasks')
          .find({ project_id })
          .sort({ position: 1 })
          .toArray();

        context = buildProjectContext({
          ...project,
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
        });
      }
    } else {
      // Get general context from recent projects
      const projects = await db.collection('projects')
        .find({})
        .sort({ created_at: -1 })
        .limit(5)
        .toArray();

      if (projects.length > 0) {
        const projectsWithTasks = await Promise.all(
          projects.map(async (project) => {
            const tasks = await db.collection('tasks')
              .find({ project_id: project._id.toString() })
              .sort({ position: 1 })
              .toArray();

            return {
              ...project,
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
          })
        );

        context = projectsWithTasks.map(p => buildProjectContext(p)).join('\n\n');
      }
    }

    const answer = await askGemini(question, context);

    res.json({ answer });
  } catch (error) {
    console.error('Error asking AI:', error);
    res.status(500).json({ error: 'Failed to get answer' });
  }
});

function buildProjectContext(project: any): string {
  const tasks = project.tasks || [];
  const statusCounts: Record<string, number> = {};
  
  tasks.forEach((task: any) => {
    statusCounts[task.status] = (statusCounts[task.status] || 0) + 1;
  });

  let context = `Project: ${project.name}\n`;
  context += `Description: ${project.description}\n`;
  context += `Total tasks: ${tasks.length}\n`;
  context += `Status breakdown: ${Object.entries(statusCounts)
    .map(([status, count]) => `${status}: ${count}`)
    .join(', ')}\n`;
  context += `Tasks:\n`;
  
  tasks.forEach((task: any) => {
    context += `- [${task.status}] ${task.title}: ${task.description}\n`;
  });

  return context;
}

async function generateSummary(project: any): Promise<string> {
  if (!GEMINI_API_KEY) {
    return 'Gemini API key not configured. Please add GEMINI_API_KEY to your environment variables.';
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const context = buildProjectContext(project);
    const prompt = `Generate a concise 2-3 sentence summary of this project's current status:\n\n${context}\n\nFocus on progress, what's completed, what's in progress, and what's pending.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return 'Failed to generate summary due to API error.';
  }
}

async function askGemini(question: string, context: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    return 'Gemini API key not configured. Please add GEMINI_API_KEY to your environment variables to enable AI features.';
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const prompt = `Context about projects and tasks:\n${context}\n\nUser question: ${question}\n\nProvide a helpful, concise answer based on the context provided.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return 'Failed to get answer due to API error.';
  }
}

export default router;
