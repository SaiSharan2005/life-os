import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  BrainCircuit, 
  Target, 
  CalendarDays, 
  RotateCcw,
  BarChart3,
  Settings,
  Sparkles,
  LogOut
} from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { cn } from '../../lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: FolderKanban, label: 'Projects', path: '/projects' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: BrainCircuit, label: 'Knowledge', path: '/knowledge' },
  { icon: Target, label: 'Goals', path: '/goals' },
  { icon: CalendarDays, label: 'Calendar', path: '/calendar' },
  { icon: RotateCcw, label: 'Reviews', path: '/reviews' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
];

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed } = useUIStore();
  const logout = useAuthStore((s) => s.logout);

  return (
    <div
      className={cn(
        'h-screen flex flex-col shrink-0 transition-all duration-300 ease-in-out border-r',
        'border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar-bg))]',
        sidebarCollapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'h-16 flex items-center border-b border-[hsl(var(--sidebar-border))] shrink-0',
        sidebarCollapsed ? 'justify-center px-0' : 'px-4 gap-3'
      )}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-primary-foreground shrink-0 shadow-md glow-sm">
          <Sparkles size={16} />
        </div>
        {!sidebarCollapsed && (
          <div>
            <span className="font-bold text-sm tracking-tight text-foreground">Personal OS</span>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">v2.0</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            title={sidebarCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              cn(
                'group flex items-center rounded-lg transition-all duration-150 relative',
                'text-sm font-medium',
                sidebarCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-2.5 gap-3',
                isActive
                  ? 'sidebar-item-active text-foreground bg-accent glow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={18} className={cn('shrink-0 transition-colors', isActive ? 'text-primary' : 'group-hover:text-foreground')} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Settings */}
      <div className="p-2 border-t border-[hsl(var(--sidebar-border))]">
        <NavLink
          to="/settings"
          title={sidebarCollapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            cn(
              'group flex items-center rounded-lg transition-all duration-150 relative',
              'text-sm font-medium',
              sidebarCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-2.5 gap-3',
              isActive
                ? 'sidebar-item-active text-foreground bg-accent'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            )
          }
        >
          {({ isActive }) => (
            <>
              <Settings size={18} className={cn('shrink-0', isActive ? 'text-primary' : '')} />
              {!sidebarCollapsed && <span>Settings</span>}
            </>
          )}
        </NavLink>
        <button
          onClick={logout}
          title={sidebarCollapsed ? 'Log out' : undefined}
          className={cn(
            'mt-0.5 flex items-center rounded-lg transition-all duration-150 text-sm font-medium w-full',
            'text-muted-foreground hover:text-foreground hover:bg-secondary/60',
            sidebarCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-2.5 gap-3'
          )}
        >
          <LogOut size={18} className="shrink-0" />
          {!sidebarCollapsed && <span>Log out</span>}
        </button>
      </div>
    </div>
  );
};
