import { useState, useEffect } from 'react';
import { Bell, Volume2, VolumeX, Play } from 'lucide-react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { NOTIFICATION_SOUNDS, notificationService, NotificationSettings as Settings } from '../utils/notificationService';

export function NotificationSettings() {
  const [settings, setSettings] = useState<Settings>(notificationService.getSettings());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Request notification permission when component mounts
    notificationService.requestNotificationPermission();
  }, []);

  const handleSettingsChange = (newSettings: Partial<Settings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    notificationService.saveSettings(updated);
  };

  const handleTestSound = async () => {
    await notificationService.playNotificationSound(settings.soundId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Bell className="w-5 h-5 mr-3" />
          <span>Notifications</span>
          {settings.enabled && (
            <span className="ml-auto w-2 h-2 bg-green-500 rounded-full"></span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Notification Settings</DialogTitle>
          <DialogDescription>
            Configure sound alerts for your upcoming classes
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          {/* Enable/Disable Notifications */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Get reminded before classes
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(checked) => 
                handleSettingsChange({ enabled: checked })
              }
            />
          </div>

          {settings.enabled && (
            <>
              {/* Reminder Time */}
              <div className="space-y-2">
                <Label>Reminder Time</Label>
                <Select
                  value={settings.reminderMinutes.toString()}
                  onValueChange={(value) => 
                    handleSettingsChange({ reminderMinutes: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 minutes before</SelectItem>
                    <SelectItem value="10">10 minutes before</SelectItem>
                    <SelectItem value="15">15 minutes before</SelectItem>
                    <SelectItem value="20">20 minutes before</SelectItem>
                    <SelectItem value="30">30 minutes before</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notification Sound */}
              <div className="space-y-2">
                <Label>Notification Sound</Label>
                <div className="flex gap-2">
                  <Select
                    value={settings.soundId}
                    onValueChange={(value) => 
                      handleSettingsChange({ soundId: value })
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {NOTIFICATION_SOUNDS.map((sound) => (
                        <SelectItem key={sound.id} value={sound.id}>
                          {sound.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleTestSound}
                    title="Test sound"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Volume Control */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Volume</Label>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(settings.volume * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <VolumeX className="w-4 h-4 text-muted-foreground" />
                  <Slider
                    value={[settings.volume]}
                    onValueChange={([value]) => 
                      handleSettingsChange({ volume: value })
                    }
                    max={1}
                    step={0.1}
                    className="flex-1"
                  />
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>

              {/* Status Info */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-3 rounded-lg">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 animate-pulse"></div>
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      ✅ Reminders Active
                    </p>
                    <p className="text-xs text-green-700 mt-1">
                      You'll be notified {settings.reminderMinutes} minutes before each class with sound and visual alerts
                    </p>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  💡 <strong>Tip:</strong> Make sure your browser allows notifications and sound. The app checks for upcoming classes every minute.
                </p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}