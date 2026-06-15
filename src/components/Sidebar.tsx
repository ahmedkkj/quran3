import { Film, Type, Music, Settings2, Image as ImageIcon, Sparkles } from "lucide-react";
import { cn } from "../lib/utils";

const tabs = [
  { id: "media", icon: Film, label: "Media" },
  { id: "quran", icon: Type, label: "Quran Text" },
  { id: "audio", icon: Music, label: "Audio AI" },
  { id: "bg", icon: ImageIcon, label: "Backgrounds" },
  { id: "effects", icon: Sparkles, label: "Effects" },
  { id: "settings", icon: Settings2, label: "Design" },
];

interface SidebarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <div className="flex flex-col bg-app-card border-r border-app-border p-4 gap-2 z-10 w-full col-start-1 col-end-2 row-start-2 row-end-3">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm",
              isActive 
                ? "bg-app-accent/10 text-app-accent font-medium" 
                : "text-app-text-dim hover:text-app-text hover:bg-white/5"
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        );
      })}

      <div className="mt-auto p-4 bg-app-gold/10 border border-app-gold/20 rounded-xl">
        <div className="text-app-gold text-xs font-bold mb-1">Pro Plan Active</div>
        <div className="text-[11px] text-app-text-dim leading-tight">Enjoy unlimited 4K video rendering.</div>
      </div>
    </div>
  );
}
