import { Project, Task, AISummary } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const headers = {
  'Content-Type': 'application/json',
};

export const api = {
  projects: {
    list: async (): Promise<Project[]> => {
      const response = await fetch(`${API_BASE_URL}/projects`, { headers });
      if (!response.ok) throw new Error('Failed to fetch projects');
      return response.json();
    },

    get: async (id: string): Promise<Project> => {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, { headers });
      if (!response.ok) throw new Error('Failed to fetch project');
      return response.json();
    },

    create: async (data: { name: string; description?: string; statuses?: string[] }): Promise<Project> => {
      const response = await fetch(`${API_BASE_URL}/projects`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create project');
      return response.json();
    },

    update: async (id: string, data: Partial<Project>): Promise<Project> => {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update project');
      return response.json();
    },

    delete: async (id: string): Promise<void> => {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (!response.ok) throw new Error('Failed to delete project');
    },
  },

  tasks: {
    list: async (projectId?: string): Promise<Task[]> => {
      const url = projectId
        ? `${API_BASE_URL}/tasks?project_id=${projectId}`
        : `${API_BASE_URL}/tasks`;
      const response = await fetch(url, { headers });
      if (!response.ok) throw new Error('Failed to fetch tasks');
      return response.json();
    },

    get: async (id: string): Promise<Task> => {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}`, { headers });
      if (!response.ok) throw new Error('Failed to fetch task');
      return response.json();
    },

    create: async (data: { project_id: string; title: string; description?: string; status?: string; position?: number }): Promise<Task> => {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create task');
      return response.json();
    },

    update: async (id: string, data: Partial<Task>): Promise<Task> => {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update task');
      return response.json();
    },

    delete: async (id: string): Promise<void> => {
      const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (!response.ok) throw new Error('Failed to delete task');
    },
  },

  ai: {
    summarize: async (projectId: string): Promise<AISummary> => {
      const response = await fetch(
        `${API_BASE_URL}/ai/summarize?project_id=${projectId}`,
        { headers }
      );
      if (!response.ok) throw new Error('Failed to generate summary');
      return response.json();
    },

    ask: async (question: string, projectId?: string): Promise<{ answer: string }> => {
      const response = await fetch(`${API_BASE_URL}/ai/ask`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ question, project_id: projectId }),
      });
      if (!response.ok) throw new Error('Failed to get answer');
      return response.json();
    },
  },
};
