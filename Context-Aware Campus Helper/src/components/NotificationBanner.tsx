import { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import { notificationService } from '../utils/notificationService';

export function NotificationBanner() {
  const [settings, setSettings] = useState(notificationService.getSettings());
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Refresh settings periodically
    const interval = setInterval(() => {
      setSettings(notificationService.getSettings());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleEnableNotifications = async () => {
    const newSettings = { ...settings, enabled: true };
    notificationService.saveSettings(newSettings);
    setSettings(newSettings);
    
    // Request browser notification permission
    await notificationService.requestNotificationPermission();
  };

  if (!isVisible || settings.enabled) return null;

  return (
    <Alert className="bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200">
      <BellOff className="h-4 w-4 text-violet-600" />
      <AlertDescription className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-medium">🔔 Enable Class Reminders</p>
          <p className="text-xs text-muted-foreground mt-1">
            Get notified {settings.reminderMinutes} minutes before each class with sound alerts
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsVisible(false)}
          >
            Later
          </Button>
          <Button
            size="sm"
            onClick={handleEnableNotifications}
            className="bg-violet-600 hover:bg-violet-700"
          >
            <Bell className="w-4 h-4 mr-2" />
            Enable Now
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}