import { useState, useEffect } from 'react';
import { Project, Task } from './types';
import { api } from './lib/api';
import { ProjectCard } from './components/ProjectCard';
import { KanbanColumn } from './components/KanbanColumn';
import { AIAssistant } from './components/AIAssistant';
import { CreateProjectModal } from './components/CreateProjectModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { ArrowLeft, Plus, Sparkles, Layers } from 'lucide-react';

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [taskStatus, setTaskStatus] = useState('To Do');

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadTasks(selectedProject.id);
      loadSummary(selectedProject.id);
    }
  }, [selectedProject]);

  const loadProjects = async () => {
    try {
      const data = await api.projects.list();
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const loadTasks = async (projectId: string) => {
    try {
      const data = await api.tasks.list(projectId);
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  };

  const loadSummary = async (projectId: string) => {
    setIsLoadingSummary(true);
    try {
      const data = await api.ai.summarize(projectId);
      setSummary(data.summary);
    } catch (error) {
      setSummary('Unable to generate summary. Make sure GEMINI_API_KEY is configured.');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleCreateProject = async (data: { name: string; description: string }) => {
    try {
      await api.projects.create(data);
      loadProjects();
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.projects.delete(projectId);
      loadProjects();
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
      }
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  };

  const handleCreateTask = async (data: { title: string; description: string; status: string }) => {
    if (!selectedProject) return;
    try {
      await api.tasks.create({
        project_id: selectedProject.id,
        ...data,
      });
      loadTasks(selectedProject.id);
      loadSummary(selectedProject.id);
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await api.tasks.delete(taskId);
      if (selectedProject) {
        loadTasks(selectedProject.id);
        loadSummary(selectedProject.id);
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleTaskDrop = async (taskId: string, newStatus: string) => {
    try {
      await api.tasks.update(taskId, { status: newStatus });
      if (selectedProject) {
        loadTasks(selectedProject.id);
        loadSummary(selectedProject.id);
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  if (selectedProject) {
    const statuses = selectedProject.statuses as string[];

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto p-6">
          <div className="mb-6">
            <button
              onClick={() => setSelectedProject(null)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Projects
            </button>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedProject.name}</h1>
                  <p className="text-gray-600">{selectedProject.description}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Layers className="w-4 h-4" />
                  <span>{tasks.length} tasks</span>
                </div>
              </div>

              {isLoadingSummary ? (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span className="text-sm">Generating AI summary...</span>
                  </div>
                </div>
              ) : summary && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-blue-900 mb-1">AI Summary</h3>
                      <p className="text-sm text-gray-700">{summary}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {statuses.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={tasks.filter((t) => t.status === status)}
                onAddTask={() => {
                  setTaskStatus(status);
                  setIsCreateTaskOpen(true);
                }}
                onDeleteTask={handleDeleteTask}
                onDrop={handleTaskDrop}
              />
            ))}
          </div>

          <CreateTaskModal
            isOpen={isCreateTaskOpen}
            onClose={() => setIsCreateTaskOpen(false)}
            onCreate={handleCreateTask}
            defaultStatus={taskStatus}
          />

          <AIAssistant projectId={selectedProject.id} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">BoltBoard</h1>
              <p className="text-gray-600">AI-powered project management made simple</p>
            </div>
            <button
              onClick={() => setIsCreateProjectOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
            >
              <Plus className="w-5 h-5" />
              New Project
            </button>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-block p-6 bg-white rounded-full shadow-sm mb-4">
              <Layers className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No projects yet</h3>
            <p className="text-gray-600 mb-6">Create your first project to get started</p>
            <button
              onClick={() => setIsCreateProjectOpen(true)}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={() => setSelectedProject(project)}
                onDelete={() => handleDeleteProject(project.id)}
              />
            ))}
          </div>
        )}

        <CreateProjectModal
          isOpen={isCreateProjectOpen}
          onClose={() => setIsCreateProjectOpen(false)}
          onCreate={handleCreateProject}
        />

        <AIAssistant />
      </div>
    </div>
  );
}

export default App;
