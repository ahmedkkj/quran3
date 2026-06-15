import React, { createContext, useContext, useState } from "react";
import { Project, Verses } from "../types";

interface ProjectContextType {
  project: Project;
  setProject: React.Dispatch<React.SetStateAction<Project>>;
}

const defaultProject: Project = {
  id: "1",
  userId: "user",
  name: "Untitled Project",
  backgroundUrl: "https://images.unsplash.com/photo-1564769625905-50e93615e061?w=400&h=800&fit=crop",
  isAnimatedBackground: false,
  verses: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [project, setProject] = useState<Project>(defaultProject);
  return (
    <ProjectContext.Provider value={{ project, setProject }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error("useProject must be used within ProjectProvider");
  return context;
}
