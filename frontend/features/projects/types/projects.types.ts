export interface ProjectUser {
  id: number;
  name: string | null;
  image: string | null;
  githubLink: string | null;
}

export interface ProjectComment {
  id: number;
  content: string;
  projectId: number;
  userId: number;
  createdAt: string;
  user: ProjectUser;
}

export interface Project {
  id: number;
  title: string;
  description: string | null;
  repoUrl: string;
  demoUrl: string | null;
  image: string | null;
  technologies: string[];
  features: string[];
  userId: number;
  createdAt: string;
  updatedAt: string;
  user: ProjectUser;
  _count: {
    comments: number;
  };
}

export interface ProjectDetail extends Project {
  comments: ProjectComment[];
}

export interface ProjectsResponse {
  data: Project[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export type ProjectSort = "newest" | "oldest" | "title-asc";

export interface ProjectFormValues {
  title: string;
  description: string;
  repoUrl: string;
  demoUrl: string;
  image: string;
  technologies: { value: string }[];
  features: { value: string }[];
}
