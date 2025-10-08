import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Sidebar } from './Sidebar';

interface ResponsiveSidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
  userEmail: string;
}

export function ResponsiveSidebar({ currentPage, onPageChange, onLogout, userEmail }: ResponsiveSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`hidden md:flex lg:flex relative transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Collapse/Expand Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 z-10 w-6 h-6 rounded-full border bg-background shadow-md"
      >
        {isCollapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </Button>

      {/* Sidebar Content */}
      <div className={`transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} overflow-hidden`}>
        {isCollapsed ? (
          <CollapsedSidebar 
            currentPage={currentPage}
            onPageChange={onPageChange}
            onLogout={onLogout}
          />
        ) : (
          <Sidebar
            currentPage={currentPage}
            onPageChange={onPageChange}
            onLogout={onLogout}
            userEmail={userEmail}
          />
        )}
      </div>
    </div>
  );
}

interface CollapsedSidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
}

function CollapsedSidebar({ currentPage, onPageChange, onLogout }: CollapsedSidebarProps) {
  const menuItems = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'schedule', icon: '📅', label: 'Schedule' },
    { id: 'tasks', icon: '✓', label: 'Tasks' },
    { id: 'notes', icon: '📝', label: 'Notes' },
  ];

  return (
    <div className="w-16 h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* User Avatar */}
      <div className="p-3 border-b border-sidebar-border">
        <div className="w-10 h-10 bg-sidebar-accent rounded-full flex items-center justify-center">
          <span className="text-lg">👤</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-2">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`w-full h-10 flex items-center justify-center rounded-lg transition-colors ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                }`}
                title={item.label}
              >
                <span className="text-lg">{item.icon}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Logout Button */}
      <div className="p-2 border-t border-sidebar-border">
        <button
          onClick={onLogout}
          className="w-full h-10 flex items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
          title="Logout"
        >
          <span className="text-lg">🚪</span>
        </button>
      </div>
    </div>
  );
}