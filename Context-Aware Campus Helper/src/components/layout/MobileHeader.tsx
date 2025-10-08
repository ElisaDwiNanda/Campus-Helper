import { useState } from 'react';
import { Menu, Bell, MapPin, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { Sidebar } from './Sidebar';
import { ContextPanel } from './ContextPanel';

interface MobileHeaderProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
  userEmail: string;
}

export function MobileHeader({ currentPage, onPageChange, onLogout, userEmail }: MobileHeaderProps) {
  const [isContextPanelOpen, setIsContextPanelOpen] = useState(false);

  const getPageTitle = () => {
    switch (currentPage) {
      case 'home': return 'Campus Helper';
      case 'schedule': return 'Schedule';
      case 'tasks': return 'Tasks';
      case 'notes': return 'Notes';
      case 'campus': return 'Campus Map';
      default: return 'Campus Helper';
    }
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden bg-background border-b border-border px-4 py-3 flex items-center justify-between">
        {/* Left: Navigation Menu */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar
              currentPage={currentPage}
              onPageChange={onPageChange}
              onLogout={onLogout}
              userEmail={userEmail}
            />
          </SheetContent>
        </Sheet>

        {/* Center: Page Title */}
        <h1 className="font-semibold text-lg">{getPageTitle()}</h1>

        {/* Right: Context Panel Toggle */}
        <Sheet open={isContextPanelOpen} onOpenChange={setIsContextPanelOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm">
              <div className="relative">
                <Bell className="w-5 h-5" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>
              </div>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="p-0 w-80 sm:w-96">
            <SheetHeader className="p-4 border-b">
              <SheetTitle>Notifications & Map</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-hidden">
              <ContextPanel userEmail={userEmail} />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Tablet Context Panel Toggle */}
      <div className="hidden md:block lg:hidden fixed bottom-6 right-6 z-50">
        <Sheet open={isContextPanelOpen} onOpenChange={setIsContextPanelOpen}>
          <SheetTrigger asChild>
            <Button size="lg" className="rounded-full shadow-lg">
              <MapPin className="w-5 h-5 mr-2" />
              Map & Alerts
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="p-0 w-80">
            <SheetHeader className="p-4 border-b">
              <SheetTitle>Campus Assistant</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-hidden">
              <ContextPanel userEmail={userEmail} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}