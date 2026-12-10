import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/shell/Sidebar';
import { CommandPalette } from '../components/shell/CommandPalette';
import { useUIStore } from '../store/uiStore';
import { Menu, Search, Bell } from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';

export const MainLayout: React.FC = () => {
  const { toggleSidebar, setCommandPaletteOpen } = useUIStore();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className={cn(
          'h-16 border-b border-border flex items-center justify-between px-5 shrink-0',
          'bg-[hsl(var(--card))/80] backdrop-blur-sm'
        )}>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="text-muted-foreground hover:text-foreground h-9 w-9"
            >
              <Menu size={18} />
            </Button>
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className={cn(
                'hidden md:flex items-center gap-2.5 text-sm text-muted-foreground',
                'bg-secondary/60 hover:bg-secondary px-3.5 py-2 rounded-lg border border-border/50',
                'w-64 transition-all duration-200 hover:border-border hover:text-foreground/80 group'
              )}
            >
              <Search size={14} className="group-hover:text-primary transition-colors" />
              <span className="flex-1 text-left">Search everything...</span>
              <kbd className="text-[10px] bg-background/50 border border-border rounded px-1.5 py-0.5 font-mono opacity-60">⌘K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground h-9 w-9 relative"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary ring-2 ring-background" />
            </Button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/40 to-blue-500/40 border border-border flex items-center justify-center text-xs font-semibold text-foreground">
              V
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto relative">
          <Outlet />
        </main>
      </div>
      
      <CommandPalette />
    </div>
  );
};
