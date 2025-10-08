import { useState, useEffect } from 'react';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { ResponsiveSidebar } from './components/layout/ResponsiveSidebar';
import { MobileHeader } from './components/layout/MobileHeader';
import { ContextPanel } from './components/layout/ContextPanel';
import { HomePage } from './components/pages/HomePage';
import { SchedulePage } from './components/pages/SchedulePage';
import { TasksPage } from './components/pages/TasksPage';
import { NotesPage } from './components/pages/NotesPage';
import { CampusMap } from './components/CampusMap';
import { APISetupGuide } from './components/APISetupGuide';
import { Toaster } from './components/ui/sonner';
import { notificationService } from './utils/notificationService';

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentPage, setCurrentPage] = useState('home');

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('campus_current_user');
    if (savedUser) {
      setCurrentUser(savedUser);
    }
  }, []);

  // Notification checker - runs every minute when user is logged in
  useEffect(() => {
    if (!currentUser) return;

    // Check immediately on login
    notificationService.checkAndNotify(currentUser);

    // Then check every minute
    const notificationInterval = setInterval(() => {
      notificationService.checkAndNotify(currentUser);
    }, 60000); // Check every 60 seconds

    return () => {
      clearInterval(notificationInterval);
    };
  }, [currentUser]);

  const handleLogin = (email: string) => {
    setCurrentUser(email);
    localStorage.setItem('campus_current_user', email);
  };

  const handleRegister = (email: string) => {
    setCurrentUser(email);
    localStorage.setItem('campus_current_user', email);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('campus_current_user');
    setCurrentPage('home');
  };

  const renderCurrentPage = () => {
    if (!currentUser) return null;

    switch (currentPage) {
      case 'home':
        return <HomePage userEmail={currentUser} onPageChange={setCurrentPage} />;
      case 'schedule':
        return <SchedulePage userEmail={currentUser} />;
      case 'tasks':
        return <TasksPage userEmail={currentUser} />;
      case 'notes':
        return <NotesPage userEmail={currentUser} />;
      case 'campus':
        return <CampusMap />;
      default:
        return <HomePage userEmail={currentUser} />;
    }
  };

  // Authentication screens
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-pink-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto">
          {authMode === 'login' ? (
            <LoginForm
              onLogin={handleLogin}
              onSwitchToRegister={() => setAuthMode('register')}
            />
          ) : (
            <RegisterForm
              onRegister={handleRegister}
              onSwitchToLogin={() => setAuthMode('login')}
            />
          )}
        </div>
      </div>
    );
  }

  // Main application layout
  return (
    <div className="h-screen flex flex-col lg:flex-row bg-background">
      {/* Mobile Header */}
      <MobileHeader
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onLogout={handleLogout}
        userEmail={currentUser}
      />

      <div className="flex-1 flex lg:h-screen">
        {/* Responsive Left Sidebar - Hidden on mobile, collapsible on tablet/desktop */}
        <ResponsiveSidebar
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onLogout={handleLogout}
          userEmail={currentUser}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto">
            {renderCurrentPage()}
          </main>
        </div>

        {/* Right Context Panel - Only visible on large screens */}
        <div className="hidden xl:block">
          <ContextPanel userEmail={currentUser} />
        </div>
      </div>
      
      {/* Toast Notifications */}
      <Toaster position="top-right" />
    </div>
  );
}