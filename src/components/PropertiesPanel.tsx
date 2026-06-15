import React, { useState, useRef } from "react";
import { UploadCloud, Wand2, Type, Music, LayoutTemplate, Volume2, Search, SlidersHorizontal, Loader2, Play } from "lucide-react";
import { cn } from "../lib/utils";
import { useProject } from "./ProjectContext";

interface PropertiesPanelProps {
  activeTab: string;
}

export default function PropertiesPanel({ activeTab }: PropertiesPanelProps) {
  const { project, setProject } = useProject();

  return (
    <div className="flex flex-col z-10 font-sans w-full col-start-3 col-end-4 row-start-2 row-end-3 bg-app-card border-l border-app-border">
      <div className="h-14 border-b border-app-border flex items-center px-5 shrink-0 bg-transparent">
        <h2 className="font-semibold text-app-text tracking-wide capitalize flex items-center gap-2 text-sm">
          {activeTab === 'media' && <><UploadCloud className="w-4 h-4 text-emerald-400" /> Media Library</>}
          {activeTab === 'quran' && <><Type className="w-4 h-4 text-emerald-400" /> Quran Text Auto-Sync</>}
          {activeTab === 'audio' && <><Music className="w-4 h-4 text-emerald-400" /> AI Audio Processing</>}
          {activeTab === 'bg' && <><LayoutTemplate className="w-4 h-4 text-emerald-400" /> Backgrounds</>}
          {activeTab === 'effects' && <><Wand2 className="w-4 h-4 text-emerald-400" /> Visual Effects</>}
          {activeTab === 'settings' && <><SlidersHorizontal className="w-4 h-4 text-emerald-400" /> Global Design</>}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
        {activeTab === 'audio' && <AudioPanel project={project} setProject={setProject} />}
        {activeTab === 'quran' && <QuranPanel project={project} setProject={setProject} />}
        {activeTab === 'bg' && <BackgroundPanel project={project} setProject={setProject} />}
        {activeTab === 'media' && <MediaPanel project={project} setProject={setProject} />}
        {activeTab === 'settings' && <SettingsPanel />}
      </div>
    </div>
  );
}

function MediaPanel({ project, setProject }: any) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("media", file);

      // Save local reference for immediate playback if needed
      const objectUrl = URL.createObjectURL(file);
      setProject((p: any) => ({
        ...p,
        audioUrl: objectUrl,
        backgroundUrl: objectUrl,
        isAnimatedBackground: file.type.startsWith('video/')
      }));
      
      const res = await fetch("/api/analyze-recitation", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) throw new Error("Analysis failed");
      const data = await res.json();
      
      setProject((p: any) => ({
        ...p,
        surahName: data.surah,
        ayahRange: data.ayahRange,
        verses: data.verses || []
      }));
    } catch(err) {
      console.error(err);
      alert("Failed to analyze media file! Ensure GEMINI_API_KEY is set in settings.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div 
        onClick={handleUploadClick}
        className={cn("border-2 border-dashed border-app-border hover:border-app-accent hover:bg-app-accent/5 transition-all rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer group", isUploading && "opacity-50 pointer-events-none")}>
        <input type="file" ref={fileInputRef} className="hidden" accept="audio/*,video/*" onChange={handleFileChange} />
        <div className="w-12 h-12 rounded-full bg-app-bg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform border border-app-border">
          {isUploading ? <Loader2 className="w-6 h-6 animate-spin text-app-accent" /> : <UploadCloud className="w-6 h-6 text-app-text-dim group-hover:text-app-accent" />}
        </div>
        <p className="text-sm font-medium text-app-text mb-1">{isUploading ? "Analyzing with AI..." : "Upload media to Transcribe AI"}</p>
        <p className="text-xs text-app-text-dim">Supports MP3, WAV, MP4, MOV</p>
      </div>

      {project.verses.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Processed Verses</h3>
          <div className="bg-app-bg p-3 rounded-lg border border-app-border/50 text-sm">
            <p className="font-semibold text-app-accent">Surah {project.surahName}</p>
            <p className="text-app-text-dim text-xs mt-1">Found {project.verses.length} verses</p>
          </div>
        </div>
      )}
    </div>
  );
}

function AudioPanel({ project, setProject }: any) {
  const famousReciters = [
    { id: 1, name: "Mishary Alafasy" },
    { id: 2, name: "Abdul Basit Abdul Samad" },
    { id: 3, name: "Omar Hisham Al Arabi" },
    { id: 4, name: "Mahmoud Khalil Al-Hussary" },
    { id: 5, name: "Yasser Al-Dosari" },
    { id: 6, name: "Islam Sobhi" },
    { id: 7, name: "Mansour Al-Salimi" },
    { id: 8, name: "Saad Al-Ghamdi" },
    { id: 9, name: "Ahmed Al-Ajmi" },
    { id: 10, name: "Maher Al-Muaiqly" },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-app-accent/10 border border-app-accent/20 rounded-xl p-4 flex gap-3">
        <Wand2 className="w-8 h-8 text-app-accent shrink-0" />
        <div>
          <h3 className="text-sm font-medium text-app-accent mb-1">AI Voice Enhancement</h3>
          <p className="text-[11px] text-app-accent/70 leading-relaxed">Automatically remove background noise, hiss, and balance EQ precisely for Quranic recitation.</p>
          <button className="mt-3 bg-app-accent hover:bg-emerald-400 text-white text-xs font-medium px-3 py-1.5 rounded transition-colors w-full border-none">
            Apply AI Enhancement
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Reciter Catalog</h3>
        <select className="w-full bg-app-bg border border-app-border rounded-lg p-2.5 text-sm text-app-text outline-none focus:border-app-accent" defaultValue="">
          <option value="" disabled>Select Famous Reciter</option>
          {famousReciters.map(r => (
            <option key={r.id} value={r.name}>{r.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Acoustic Effects</h3>
        
        {['Studio Voice', 'Mosque Reverb', 'Deep Echo'].map((effect, i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm text-app-text">{effect}</label>
              <div className="relative inline-block w-8 mr-2 align-middle select-none transition duration-200 ease-in">
                  <input type="checkbox" name="toggle" id={`toggle-${i}`} className="toggle-checkbox absolute block w-4 h-4 rounded-full bg-white border-4 appearance-none cursor-pointer border-neutral-600 checked:right-0 checked:border-app-accent transition-all duration-300" defaultChecked={i===1} />
                  <label htmlFor={`toggle-${i}`} className="toggle-label block overflow-hidden h-4 rounded-full bg-app-border cursor-pointer"></label>
              </div>
            </div>
            {i === 1 && (
              <div className="flex items-center gap-2">
                <div className="relative w-full h-1 bg-app-border rounded-lg overflow-hidden">
                  <div className="absolute top-0 left-0 h-full bg-app-accent w-[40%] rounded-lg"></div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function QuranPanel({ project, setProject }: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 bg-app-bg border border-app-border rounded-lg p-2">
        <Search className="w-4 h-4 text-app-text-dim ml-1" />
        <input 
          type="text" 
          placeholder="Search Surah or Ayah..." 
          className="bg-transparent text-sm text-app-text placeholder-app-text-dim outline-none w-full"
        />
      </div>

      <div className="space-y-3">
         <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Auto-Sync via AI</h3>
         <button className="w-full flex items-center justify-center gap-2 bg-app-bg hover:brightness-110 border border-app-border text-app-text rounded-lg p-3 text-sm transition-all group">
            <Wand2 className="w-4 h-4 text-app-accent group-hover:rotate-12 transition-transform" />
            Transcribe from Audio (Whisper)
         </button>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Manual Selection</h3>
        <div className="grid grid-cols-2 gap-2">
          <select className="bg-app-bg border border-app-border text-sm rounded-lg p-2.5 text-app-text outline-none focus:border-app-accent">
            <option>Al-Mulk</option>
            <option>Yaseen</option>
            <option>Al-Kahf</option>
          </select>
          <div className="flex gap-2">
            <input type="number" placeholder="From" className="bg-app-bg border border-app-border text-sm rounded-lg p-2 text-app-text outline-none w-full focus:border-app-accent text-center" defaultValue="1" />
            <input type="number" placeholder="To" className="bg-app-bg border border-app-border text-sm rounded-lg p-2 text-app-text outline-none w-full focus:border-app-accent text-center" defaultValue="5" />
          </div>
        </div>
        <button className="w-full bg-app-bg hover:brightness-110 text-white rounded-lg p-2.5 text-sm transition-colors font-medium border border-app-border">
            Import Verses
        </button>
      </div>
    </div>
  );
}

function SettingsPanel() {
   return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Typography</h3>
        <div>
          <label className="text-xs text-app-text-dim block mb-1.5">Font Family</label>
          <select className="w-full bg-app-bg border border-app-border text-sm rounded-lg p-2 text-app-text outline-none focus:border-app-accent">
            <option>Uthmanic Hafs</option>
            <option>Amiri Quran</option>
            <option>Noto Naskh Arabic</option>
          </select>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs text-app-text-dim block mb-1.5">Size</label>
            <div className="relative w-full h-1 bg-app-border rounded-lg overflow-hidden">
               <div className="absolute top-0 left-0 h-full bg-white w-[80%] rounded-lg"></div>
            </div>
          </div>
          <div className="w-10 text-right text-xs font-mono text-app-text-dim mt-4">80px</div>
        </div>
      </div>

       <div className="space-y-4">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Text Effect</h3>
        <div className="grid grid-cols-2 gap-2">
           {['Word by Word', 'Fade In', 'Golden Glow', 'Typewriter'].map((ef, i) => (
             <button key={i} className={cn("p-2 rounded-lg text-xs font-medium border transition-colors", i === 1 ? "bg-app-accent text-white border-transparent" : "bg-app-bg border-app-border text-app-text hover:brightness-110")}>
               {ef}
             </button>
           ))}
        </div>
       </div>

    </div>
   )
}

function BackgroundPanel({ project, setProject }: any) {
  const backgrounds = [
    { name: 'Animated Ocean', url: 'https://cdn.pixabay.com/video/2021/08/04/83896-586716954_tiny.mp4', isVideo: true },
    { name: 'Animated Particles', url: 'https://cdn.pixabay.com/video/2019/04/10/22616-330607730_tiny.mp4', isVideo: true },
    { name: 'Animated Nebula', url: 'https://cdn.pixabay.com/video/2020/04/09/35889-408101683_tiny.mp4', isVideo: true },
    { name: 'Desert Night', url: 'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=400&h=800&fit=crop', isVideo: false },
    { name: 'Mosque Interior', url: 'https://images.unsplash.com/photo-1564769625905-50e93615e061?w=400&h=800&fit=crop', isVideo: false },
    { name: 'Kaaba Minimal', url: 'https://images.unsplash.com/photo-1565552643952-ec06450f3f26?w=400&h=800&fit=crop', isVideo: false },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Library (Static & Animated)</h3>
        <div className="grid grid-cols-2 gap-2">
          {backgrounds.map((bg, i) => (
            <div 
              key={i} 
              onClick={() => setProject((p: any) => ({ ...p, backgroundUrl: bg.url, isAnimatedBackground: bg.isVideo }))}
              className={cn("aspect-[9/16] bg-app-bg rounded-lg border relative overflow-hidden group cursor-pointer", project.backgroundUrl === bg.url ? "border-app-accent shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "border-app-border")}
            >
               {bg.isVideo ? (
                  <video src={bg.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" autoPlay muted loop />
               ) : (
                  <img src={bg.url} alt={bg.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
               )}
               {bg.isVideo && <div className="absolute top-1 right-1 bg-app-accent text-white text-[8px] font-bold px-1 rounded uppercase">Video</div>}
               <span className="absolute bottom-1 left-1 right-1 text-center bg-black/50 text-[10px] font-medium text-white drop-shadow-md py-0.5 rounded backdrop-blur-sm">{bg.name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-4 pt-4 border-t border-app-border">
        <h3 className="text-xs font-semibold text-app-text-dim uppercase tracking-wider">Overlay</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs text-app-text-dim block mb-1.5">Darken</label>
            <div className="relative w-full h-1 bg-app-border rounded-lg overflow-hidden">
               <div className="absolute top-0 left-0 h-full bg-white w-[60%] rounded-lg"></div>
            </div>
          </div>
          <div className="w-10 text-right text-xs font-mono text-app-text-dim mt-4">60%</div>
        </div>
      </div>
    </div>
  )
}

function ImageIcon(props: any) {
  return <Image {...props} />
}
import { Image } from "lucide-react";
