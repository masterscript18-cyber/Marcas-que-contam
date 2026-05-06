export type ProjectStatus = 'idle' | 'analyzing' | 'completed';

export interface Project {
  id: string;
  name: string;
  website: string;
  instagram: string;
  status: ProjectStatus;
}
