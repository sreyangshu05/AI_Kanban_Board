export interface Project {
  id: string;
  name: string;
  description: string;
  statuses: string[];
  created_at: string;
  updated_at: string;
  tasks?: Task[];
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface AISummary {
  summary: string;
  cached: boolean;
}
