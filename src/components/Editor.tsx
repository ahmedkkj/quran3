import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Canvas from "./Canvas";
import Timeline from "./Timeline";
import PropertiesPanel from "./PropertiesPanel";
import { LayoutGroup } from "motion/react";
import { LogOut, Play, Download } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { ProjectProvider, useProject } from "./ProjectContext";

export default function Editor() {
  return (
    <ProjectProvider>
      <EditorInner />
    </ProjectProvider>
  )
}

function EditorInner() {
  const { logout, user } = useAuth();
  const { project } = useProject();
  const [activeTab, setActiveTab] = useState("media");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    let interval: any;
    let audioEl = document.getElementById("project-audio") as HTMLAudioElement;

    if (isPlaying) {
      if (audioEl) {
        audioEl.currentTime = currentTime;
        audioEl.play().catch(e => console.log(e));
      }
      
      interval = setInterval(() => {
        if (audioEl) {
           setCurrentTime(audioEl.currentTime);
        } else {
           setCurrentTime((prev) => prev + 0.1);
        }
      }, 100);
    } else {
      if (audioEl) audioEl.pause();
    }
    
    return () => {
      clearInterval(interval);
    };
  }, [isPlaying]);

  return (
    <div className="grid h-screen overflow-hidden font-sans bg-app-bg text-app-text" style={{ gridTemplateColumns: "240px 1fr 300px", gridTemplateRows: "64px 1fr 140px" }}>
      {/* Top Navigation */}
      <header className="col-span-3 border-b border-app-border bg-app-card flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-app-accent flex items-center justify-center font-bold text-white tracking-tighter">
            Q
          </div>
          <span className="font-bold text-lg tracking-tight">QuranVFX <span className="font-light opacity-60">Studio</span></span>
        </div>
        
        <div className="flex flex-1 items-center justify-center">
          <div className="text-sm font-medium text-app-text-dim bg-app-bg border border-app-border px-3 py-1.5 rounded-md flex items-center gap-3">
            <span>Untitiled Project</span>
            <span className="w-1.5 h-1.5 rounded-full bg-app-border"></span>
            <span className="text-app-text-dim/70">Auto-saved</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium hover:bg-app-bg rounded-md transition-colors border border-transparent hover:border-app-border">
            <Play className="w-4 h-4" />
            Preview
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-app-accent hover:bg-emerald-400 text-white rounded-lg transition-colors shadow-sm">
            <Download className="w-4 h-4" />
            Export Video
          </button>
          <button 
            onClick={logout}
            className="w-8 h-8 rounded-full overflow-hidden border border-app-border ml-2"
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt="User" />
            ) : (
              <div className="w-full h-full bg-app-bg flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Canvas Area */}
      <div className="flex items-center justify-center relative overflow-hidden bg-black" style={{ backgroundImage: "radial-gradient(circle at center, #1a1a1e 0%, #000 100%)" }}>
        <Canvas currentTime={currentTime} />
      </div>

      <PropertiesPanel activeTab={activeTab} />
        
      {/* Timeline */}
      <Timeline 
        isPlaying={isPlaying} 
        setIsPlaying={setIsPlaying}
        currentTime={currentTime}
        setCurrentTime={setCurrentTime}
      />
    </div>
  );
}
