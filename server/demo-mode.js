import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Demo data
const demoProjects = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Complete overhaul of company website',
    statuses: ['To Do', 'In Progress', 'Done'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    taskCount: 3
  },
  {
    id: '2', 
    name: 'Mobile App',
    description: 'iOS and Android mobile application',
    statuses: ['To Do', 'In Progress', 'Review', 'Done'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    taskCount: 5
  }
];

const demoTasks = [
  {
    id: '1',
    project_id: '1',
    title: 'Design new homepage',
    description: 'Create wireframes and mockups',
    status: 'In Progress',
    position: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    project_id: '1', 
    title: 'Implement responsive design',
    description: 'Make sure it works on all devices',
    status: 'To Do',
    position: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    project_id: '1',
    title: 'Test across browsers',
    description: 'Ensure compatibility',
    status: 'Done',
    position: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'BoltBoard Demo API is running' });
});

// Projects
app.get('/api/projects', (req, res) => {
  res.json(demoProjects);
});

app.get('/api/projects/:id', (req, res) => {
  const project = demoProjects.find(p => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  const projectTasks = demoTasks.filter(t => t.project_id === req.params.id);
  res.json({ ...project, tasks: projectTasks });
});

app.post('/api/projects', (req, res) => {
  const { name, description, statuses } = req.body;
  const newProject = {
    id: (demoProjects.length + 1).toString(),
    name,
    description: description || '',
    statuses: statuses || ['To Do', 'In Progress', 'Done'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    taskCount: 0
  };
  demoProjects.push(newProject);
  res.status(201).json(newProject);
});

// Tasks
app.get('/api/tasks', (req, res) => {
  const { project_id } = req.query;
  let tasks = demoTasks;
  if (project_id) {
    tasks = demoTasks.filter(t => t.project_id === project_id);
  }
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const { project_id, title, description, status, position } = req.body;
  const newTask = {
    id: (demoTasks.length + 1).toString(),
    project_id,
    title,
    description: description || '',
    status: status || 'To Do',
    position: position || 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  demoTasks.push(newTask);
  res.status(201).json(newTask);
});

// AI Demo
app.get('/api/ai/summarize', (req, res) => {
  const { project_id } = req.query;
  const project = demoProjects.find(p => p.id === project_id);
  const tasks = demoTasks.filter(t => t.project_id === project_id);
  
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  const summary = `This project "${project.name}" has ${tasks.length} tasks. ${tasks.filter(t => t.status === 'Done').length} completed, ${tasks.filter(t => t.status === 'In Progress').length} in progress, and ${tasks.filter(t => t.status === 'To Do').length} pending.`;
  
  res.json({
    summary,
    cached: false
  });
});

app.post('/api/ai/ask', (req, res) => {
  const { question } = req.body;
  res.json({
    answer: `Demo mode: I received your question "${question}". In the full version, I would use Google Gemini AI to provide intelligent answers about your projects.`
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 BoltBoard Demo Server running on port', PORT);
  console.log('📊 Demo data loaded:', demoProjects.length, 'projects,', demoTasks.length, 'tasks');
  console.log('🌐 Frontend: http://localhost:5173');
  console.log('🔗 API: http://localhost:3001/api');
  console.log('');
  console.log('💡 This is demo mode - no database required!');
  console.log('   To use with MongoDB, run: npm run server');
});
