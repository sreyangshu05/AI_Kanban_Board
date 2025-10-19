import { Project } from '../types';
import { Folder, Trash2 } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onSelect: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, onSelect, onDelete }: ProjectCardProps) {
  const taskCount = project.tasks?.length || 0;

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 cursor-pointer border border-gray-200">
      <div className="flex items-start justify-between" onClick={onSelect}>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Folder className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
          </div>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{project.description}</p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="bg-gray-100 px-2 py-1 rounded">{taskCount} tasks</span>
            <span>Created {new Date(project.created_at).toLocaleDateString()}</span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
