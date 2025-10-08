// Notification Service for Schedule Reminders

export interface NotificationSound {
  id: string;
  name: string;
  url: string;
}

// Available notification sounds
export const NOTIFICATION_SOUNDS: NotificationSound[] = [
  {
    id: 'gentle-bell',
    name: '🔔 Gentle Bell',
    url: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'
  },
  {
    id: 'pristine',
    name: '✨ Pristine',
    url: 'https://assets.mixkit.co/active_storage/sfx/2870/2870-preview.mp3'
  },
  {
    id: 'cheerful',
    name: '😊 Cheerful',
    url: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3'
  },
  {
    id: 'positive',
    name: '🌟 Positive',
    url: 'https://assets.mixkit.co/active_storage/sfx/2001/2001-preview.mp3'
  },
  {
    id: 'alert',
    name: '⚠️ Alert',
    url: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'
  }
];

export interface NotificationSettings {
  enabled: boolean;
  soundId: string;
  volume: number;
  reminderMinutes: number; // Minutes before event to notify
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  soundId: 'gentle-bell',
  volume: 0.5,
  reminderMinutes: 10
};

export class NotificationService {
  private audio: HTMLAudioElement | null = null;
  private notifiedEvents: Set<string> = new Set();

  getSettings(): NotificationSettings {
    const saved = localStorage.getItem('campus_notification_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  }

  saveSettings(settings: NotificationSettings): void {
    localStorage.setItem('campus_notification_settings', JSON.stringify(settings));
  }

  async playNotificationSound(soundId?: string): Promise<void> {
    const settings = this.getSettings();
    const sound = NOTIFICATION_SOUNDS.find(s => s.id === (soundId || settings.soundId));
    
    if (!sound) return;

    try {
      // Create new audio instance
      this.audio = new Audio(sound.url);
      this.audio.volume = settings.volume;
      
      await this.audio.play();
    } catch (error) {
      console.error('Failed to play notification sound:', error);
    }
  }

  stopSound(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
  }

  async checkAndNotify(userEmail: string): Promise<void> {
    const settings = this.getSettings();
    
    if (!settings.enabled) return;

    const events = JSON.parse(localStorage.getItem(`events_${userEmail}`) || '[]');
    const now = new Date();
    const reminderTime = settings.reminderMinutes * 60 * 1000; // Convert to milliseconds

    for (const event of events) {
      try {
        const eventDateTime = new Date(`${event.date}T${event.time}`);
        const timeDiff = eventDateTime.getTime() - now.getTime();

        // Check if event is within reminder window (e.g., 10 minutes before)
        const isInReminderWindow = timeDiff > 0 && timeDiff <= reminderTime + 60000; // +1 minute buffer
        const isNotYetNotified = !this.notifiedEvents.has(event.id);

        if (isInReminderWindow && isNotYetNotified) {
          // Play notification sound
          await this.playNotificationSound();
          
          // Show browser notification if permitted
          await this.showBrowserNotification(event, settings.reminderMinutes);
          
          // Show toast notification
          this.showToastNotification(event, settings.reminderMinutes);
          
          // Mark as notified
          this.notifiedEvents.add(event.id);
          
          // Clean up old notified events (older than 1 hour)
          this.cleanupNotifiedEvents(events);
        }
      } catch (error) {
        console.error('Error checking event notification:', error);
      }
    }
  }

  showToastNotification(event: any, reminderMinutes: number): void {
    // Dynamic import to avoid circular dependencies
    import('sonner@2.0.3').then(({ toast }) => {
      toast('📚 Class Reminder', {
        description: `${event.title} starts in ${reminderMinutes} minutes!\n📍 ${event.location || 'No location'}`,
        duration: 10000,
        action: event.location ? {
          label: 'Get Directions',
          onClick: () => {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
            window.open(mapsUrl, '_blank');
          }
        } : undefined
      });
    });
  }

  async showBrowserNotification(event: any, reminderMinutes: number): Promise<void> {
    if (!('Notification' in window)) return;

    try {
      if (Notification.permission === 'granted') {
        new Notification('📚 Class Reminder', {
          body: `${event.title} starts in ${reminderMinutes} minutes!\n📍 ${event.location || 'No location'}`,
          icon: '/favicon.ico',
          tag: event.id,
          requireInteraction: false
        });
      } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          new Notification('📚 Class Reminder', {
            body: `${event.title} starts in ${reminderMinutes} minutes!\n📍 ${event.location || 'No location'}`,
            icon: '/favicon.ico',
            tag: event.id
          });
        }
      }
    } catch (error) {
      console.error('Failed to show browser notification:', error);
    }
  }

  private cleanupNotifiedEvents(currentEvents: any[]): void {
    const currentEventIds = new Set(currentEvents.map(e => e.id));
    
    // Remove notified events that no longer exist
    this.notifiedEvents.forEach(id => {
      if (!currentEventIds.has(id)) {
        this.notifiedEvents.delete(id);
      }
    });
  }

  async requestNotificationPermission(): Promise<void> {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  clearNotifiedEvents(): void {
    this.notifiedEvents.clear();
  }
}

// Singleton instance
export const notificationService = new NotificationService();