import { Play, Pause, SkipBack, SkipForward, ZoomIn, ZoomOut, Maximize, FileAudio, Type } from "lucide-react";
import { cn } from "../lib/utils";
import { useProject } from "./ProjectContext";

interface TimelineProps {
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  currentTime: number;
  setCurrentTime: (time: number) => void;
}

export default function Timeline({ isPlaying, setIsPlaying, currentTime, setCurrentTime }: TimelineProps) {
  const { project } = useProject();
  // Simplified pixel ratio mapping: 1 second = 20 pixels
  const pxPerSec = 40;

  return (
    <div className="bg-app-card border-t border-app-border flex flex-col shrink-0 z-10 font-sans col-start-1 col-end-4 row-start-3 row-end-4">
      
      {/* Timeline Toolbar */}
      <div className="h-10 border-b border-app-border flex items-center justify-between px-4 bg-app-card/80">
        <div className="flex items-center gap-1">
          <button className="p-1.5 hover:bg-app-bg rounded text-app-text-dim hover:text-white transition-colors" onClick={() => setCurrentTime(Math.max(0, currentTime - 5))}>
            <SkipBack className="w-4 h-4" />
          </button>
          <button 
            className="p-1.5 hover:bg-app-bg rounded text-white transition-colors mx-1"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          </button>
          <button className="p-1.5 hover:bg-app-bg rounded text-app-text-dim hover:text-white transition-colors" onClick={() => setCurrentTime(currentTime + 5)}>
            <SkipForward className="w-4 h-4" />
          </button>
          <div className="text-xs font-mono text-app-accent ml-3 bg-app-bg px-2 py-1 rounded">
            {formatTime(currentTime)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-app-bg rounded text-app-text-dim transition-colors">
            <ZoomOut className="w-4 h-4" />
          </button>
          <div className="w-24 h-1 bg-app-border rounded-full overflow-hidden">
            <div className="w-1/3 h-full bg-app-text-dim rounded-full" />
          </div>
          <button className="p-1.5 hover:bg-app-bg rounded text-app-text-dim transition-colors">
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-app-border mx-2" />
          <button className="p-1.5 hover:bg-app-bg rounded text-app-text-dim transition-colors">
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Timeline Tracks */}
      <div className="flex-1 overflow-auto relative custom-scrollbar">
        {/* Playhead indicator */}
        <div className="absolute top-0 bottom-0 w-px bg-red-500 z-50 pointer-events-none" style={{ left: `${128 + currentTime * pxPerSec}px` }}>
          <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-red-500 absolute -top-1 -ml-[4px]" />
        </div>

        <div className="min-w-[800px] h-full flex flex-col pt-2 pb-6 px-4 gap-1 relative">
          {/* Track 1: Text */}
          <div className="flex items-center gap-2 relative">
            <div className="w-24 shrink-0 flex items-center justify-between px-2 text-[10px] text-app-text-dim font-medium absolute left-0 bg-app-card z-20 h-full">
              <span className="flex items-center gap-1.5"><Type className="w-3 h-3" /> Transcribed</span>
            </div>
            <div className="flex-1 h-9 bg-white/5 rounded flex relative overflow-hidden group ml-28">
              {project.verses.map((verse, i) => (
                <div key={i} className="absolute h-7 bg-app-accent/20 border border-app-accent rounded flex items-center px-2 group-hover:bg-app-accent/30 transition-colors cursor-pointer top-1"
                     style={{ left: `${verse.startTime * pxPerSec}px`, width: `${(verse.endTime - verse.startTime) * pxPerSec}px` }}>
                  <span className="text-[10px] text-app-accent truncate text-right w-full font-['Amiri']" dir="rtl">{verse.text}</span>
                </div>
              ))}
              {project.verses.length === 0 && <span className="text-[10px] text-app-text-dim ml-4 mt-2">No transcription...</span>}
            </div>
          </div>
          
          {/* Track 2: Audio */}
          <div className="flex items-center gap-2 mt-1 relative">
            <div className="w-24 shrink-0 flex items-center justify-between px-2 text-[10px] text-app-text-dim font-medium absolute left-0 bg-app-card z-20 h-full">
              <span className="flex items-center gap-1.5"><FileAudio className="w-3 h-3" /> Media</span>
            </div>
            <div className="flex-1 h-12 bg-white/5 rounded flex items-center relative overflow-hidden group ml-28">
              {project.audioUrl && (
                <div className="absolute left-0 w-[500px] h-10 bg-app-accent/20 border border-app-accent/50 rounded flex items-center justify-center overflow-hidden cursor-pointer group-hover:bg-app-accent/30 transition-colors">
                  {/* Simulated Audio Waveform */}
                  <div className="flex items-end gap-[1px] h-full w-full opacity-50 absolute left-0 right-0 px-1">
                    {Array.from({ length: 60 }).map((_, i) => (
                      <div key={i} className="flex-1 bg-app-accent rounded-t-sm" style={{ height: `${Math.max(10, Math.random() * 100)}%` }} />
                    ))}
                  </div>
                  <span className="text-[10px] text-white relative z-10 font-medium drop-shadow-md">Uploaded Media</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
}
