import { ObjectId } from 'mongodb';

export interface Project {
  _id?: ObjectId;
  id?: string;
  name: string;
  description: string;
  statuses: string[];
  created_at: Date;
  updated_at: Date;
  tasks?: Task[];
}

export interface Task {
  _id?: ObjectId;
  id?: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  position: number;
  created_at: Date;
  updated_at: Date;
}

export interface AISummary {
  _id?: ObjectId;
  id?: string;
  project_id: string;
  summary_text: string;
  last_updated: Date;
}

export function projectToResponse(project: any): Project {
  return {
    id: project._id.toString(),
    name: project.name,
    description: project.description,
    statuses: project.statuses,
    created_at: project.created_at,
    updated_at: project.updated_at,
    tasks: project.tasks?.map((task: any) => ({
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
}

export function taskToResponse(task: any): Task {
  return {
    id: task._id.toString(),
    project_id: task.project_id,
    title: task.title,
    description: task.description,
    status: task.status,
    position: task.position,
    created_at: task.created_at,
    updated_at: task.updated_at,
  };
}
