import { useState } from 'react';
import { Home, Calendar, CheckSquare, FileText, MapPin, LogOut, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { ThemeToggle } from '../ThemeToggle';
import { NotificationSettings } from '../NotificationSettings';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
  userEmail: string;
}

export function Sidebar({ currentPage, onPageChange, onLogout, userEmail }: SidebarProps) {
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setAvatarSrc(result);
        
        // Save to localStorage
        const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
        if (users[userEmail]) {
          users[userEmail].avatar = result;
          localStorage.setItem('campus_users', JSON.stringify(users));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Load avatar from localStorage on component mount
  useState(() => {
    const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
    const user = users[userEmail];
    if (user && user.avatar) {
      setAvatarSrc(user.avatar);
    }
  });

  const menuItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'schedule', icon: Calendar, label: 'Schedule' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'notes', icon: FileText, label: 'Notes' },
    { id: 'campus', icon: MapPin, label: 'Campus Map' },
  ];

  const getUserName = () => {
    const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
    const user = users[userEmail];
    return user ? user.name : 'User';
  };

  return (
    <div className="w-64 h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* User Profile Section */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex flex-col items-center space-y-3">
          <div className="relative cursor-pointer" onClick={() => document.getElementById('avatar-upload')?.click()}>
            <Avatar className="w-16 h-16">
              <AvatarImage src={avatarSrc || undefined} />
              <AvatarFallback>
                <User className="w-8 h-8" />
              </AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
          </div>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
          />
          <div className="text-center">
            <p className="font-medium text-sidebar-foreground">{getUserName()}</p>
            <p className="text-sidebar-foreground/60">{userEmail}</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings & Logout */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        <NotificationSettings />
        <ThemeToggle />
        <Button
          variant="ghost"
          onClick={onLogout}
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
}