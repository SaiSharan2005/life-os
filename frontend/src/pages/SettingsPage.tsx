import React from 'react';
import { useUIStore } from '../store/uiStore';
import { Moon, Sun, Download, Upload, Settings as SettingsIcon, Shield, Palette } from 'lucide-react';
import { cn } from '../lib/utils';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useUIStore();

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto w-full space-y-10 h-full overflow-y-auto custom-scrollbar relative">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Header */}
      <div className="animate-[fadeInUp_0.6s_ease-out_both]">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
            <SettingsIcon size={24} />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            Settings
          </h1>
        </div>
        <p className="text-muted-foreground font-medium ml-1">Manage your operating system preferences.</p>
      </div>

      {/* Appearance Section */}
      <section className="space-y-4 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
        <div className="flex items-center gap-3 pb-3 border-b border-border/50">
          <Palette size={18} className="text-primary" />
          <h2 className="text-lg font-bold tracking-tight text-foreground">Appearance</h2>
        </div>
        
        <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-foreground">Theme Preference</h3>
            <p className="text-sm text-muted-foreground mt-1">Select your preferred color scheme for the interface.</p>
          </div>
          
          <div className="flex items-center gap-1 bg-secondary/60 backdrop-blur-sm p-1 rounded-xl border border-border/50 shadow-inner shrink-0">
            <button 
              onClick={() => setTheme('light')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300",
                theme === 'light' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sun size={16} /> Light
            </button>
            <button 
              onClick={() => setTheme('dark')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300",
                theme === 'dark' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Moon size={16} /> Dark
            </button>
          </div>
        </div>
      </section>

      {/* Data Management Section */}
      <section className="space-y-4 animate-[fadeInUp_0.6s_ease-out_0.2s_both]">
        <div className="flex items-center gap-3 pb-3 border-b border-border/50">
          <Shield size={18} className="text-primary" />
          <h2 className="text-lg font-bold tracking-tight text-foreground">Data Management</h2>
        </div>
        
        <div className="grid gap-4">
          <div className="group bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-500/20 transition-all duration-300 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Download size={22} />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Export Data</h3>
                <p className="text-sm text-muted-foreground mt-0.5">Download a complete JSON backup of your OS.</p>
              </div>
            </div>
            <button className="px-5 py-2.5 border border-border/50 rounded-xl text-sm font-bold hover:bg-secondary hover:border-blue-500/30 hover:text-blue-500 transition-all duration-300 shrink-0 shadow-sm">
              Export JSON
            </button>
          </div>

          <div className="group bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-500/20 transition-all duration-300 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20 shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Upload size={22} />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Import Data</h3>
                <p className="text-sm text-muted-foreground mt-0.5">Restore your system from a previous backup.</p>
              </div>
            </div>
            <button className="px-5 py-2.5 border border-border/50 rounded-xl text-sm font-bold hover:bg-secondary hover:border-emerald-500/30 hover:text-emerald-500 transition-all duration-300 shrink-0 shadow-sm">
              Import...
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="space-y-4 animate-[fadeInUp_0.6s_ease-out_0.3s_both]">
        <div className="flex items-center gap-3 pb-3 border-b border-destructive/30">
          <h2 className="text-lg font-bold text-destructive">Danger Zone</h2>
        </div>
        
        <div className="bg-destructive/5 backdrop-blur-md border border-destructive/20 rounded-2xl p-6 flex items-center justify-between gap-4 shadow-sm hover:shadow-md hover:border-destructive/30 transition-all duration-300 group">
          <div>
            <h3 className="font-bold text-destructive">Erase All Data</h3>
            <p className="text-sm text-muted-foreground mt-1">Permanently delete all projects, tasks, and knowledge. This cannot be undone.</p>
          </div>
          <button className="px-5 py-2.5 bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive hover:text-destructive-foreground rounded-xl text-sm font-bold transition-all duration-300 shrink-0 shadow-sm hover:shadow-lg hover:shadow-destructive/20">
            Factory Reset
          </button>
        </div>
      </section>
    </div>
  );
};
