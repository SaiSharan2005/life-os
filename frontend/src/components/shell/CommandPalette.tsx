import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';
import { Search, FileText, CheckSquare, Target, FolderKanban, Calendar, Sun, Moon } from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setCommandPaletteOpen, theme, setTheme } = useUIStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const actions = [
    { id: 'home', label: 'Go to Dashboard', icon: Target, onSelect: () => navigate('/') },
    { id: 'projects', label: 'Go to Projects', icon: FolderKanban, onSelect: () => navigate('/projects') },
    { id: 'tasks', label: 'Go to Tasks', icon: CheckSquare, onSelect: () => navigate('/tasks') },
    { id: 'knowledge', label: 'Go to Knowledge', icon: FileText, onSelect: () => navigate('/knowledge') },
    { id: 'calendar', label: 'Go to Calendar', icon: Calendar, onSelect: () => navigate('/calendar') },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`, icon: theme === 'dark' ? Sun : Moon, onSelect: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
  ];

  const filteredActions = actions.filter(action => 
    action.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (index: number) => {
    const action = filteredActions[index];
    if (action) {
      action.onSelect();
      setCommandPaletteOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] sm:pt-[20vh] px-4">
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm" 
        onClick={() => setCommandPaletteOpen(false)}
      ></div>
      
      <div className="relative w-full max-w-xl bg-card rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col">
        <div className="flex items-center px-4 border-b border-border">
          <Search size={20} className="text-muted-foreground mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 h-14 bg-transparent border-0 focus:ring-0 text-foreground text-lg placeholder:text-muted-foreground outline-none"
            placeholder="Search commands, navigate, or create..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => Math.min(prev + 1, filteredActions.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => Math.max(prev - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                handleSelect(selectedIndex);
              }
            }}
          />
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium bg-secondary px-2 py-1 rounded">
            <span>ESC</span>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filteredActions.length === 0 ? (
            <div className="py-14 text-center text-sm text-muted-foreground">
              No results found.
            </div>
          ) : (
            <div className="space-y-1">
              {filteredActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    className={`w-full flex items-center px-4 py-3 rounded-lg text-sm transition-colors ${
                      index === selectedIndex 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-foreground hover:bg-secondary'
                    }`}
                    onClick={() => handleSelect(index)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <Icon size={16} className={`mr-3 ${index === selectedIndex ? 'opacity-100' : 'text-muted-foreground'}`} />
                    <span className="font-medium">{action.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
