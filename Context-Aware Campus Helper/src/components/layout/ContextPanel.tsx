import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';  
import { Bell, MapPin, Sparkles } from 'lucide-react';
import { AIRecommendations } from '../AIRecommendations';
import { CampusNavigatorSimple } from '../CampusNavigatorSimple';
import { WeatherCard } from '../WeatherCard';
import { aiService } from '../../utils/aiService';

interface ContextPanelProps {
  userEmail: string;
}

interface Notification {
  text: string;
  time: string;
  avatar: string;
}

export function ContextPanel({ userEmail }: ContextPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedCampusLocation, setSelectedCampusLocation] = useState<string | null>(null);

  // Generate AI notifications using AI service
  const generateNotifications = async () => {
    try {
      const userName = JSON.parse(localStorage.getItem('campus_users') || '{}')[userEmail]?.name || 'Student';
      const currentHour = new Date().getHours();
      
      // Get AI recommendations and convert to notifications
      const recommendations = await aiService.generateRecommendations(userEmail);
      
      const aiNotifications: Notification[] = recommendations.slice(0, 3).map((rec, index) => ({
        text: `${rec.title}: ${rec.description}`,
        time: `${(index + 1) * 5} min ago`,
        avatar: rec.icon
      }));

      // Add contextual notifications
      const contextNotifications: Notification[] = [
        {
          text: `Good ${currentHour < 12 ? 'morning' : currentHour < 18 ? 'afternoon' : 'evening'}, ${userName}! Check your smart recommendations for today.`,
          time: '2 min ago',
          avatar: '🌟'
        }
      ];

      setNotifications([...contextNotifications, ...aiNotifications]);
    } catch (error) {
      // Fallback notifications
      const userName = JSON.parse(localStorage.getItem('campus_users') || '{}')[userEmail]?.name || 'Student';
      const currentHour = new Date().getHours();
      
      const fallbackNotifications: Notification[] = [
        {
          text: `Good ${currentHour < 12 ? 'morning' : currentHour < 18 ? 'afternoon' : 'evening'}, ${userName}! Your campus helper is ready.`,
          time: '5 min ago',
          avatar: '🎓'
        },
        {
          text: 'Weather is perfect today at 25°C. Great time for outdoor study sessions!',
          time: '15 min ago',
          avatar: '☀️'
        },
        {
          text: 'Don\'t forget to check your schedule for upcoming assignments.',
          time: '1 hour ago',
          avatar: '⏰'
        }
      ];

      setNotifications(fallbackNotifications);
    }
  };

  // Handle navigation to campus location
  const handleNavigateToLocation = (location: string) => {
    setSelectedCampusLocation(location);
    // Scroll to campus navigator
    const navigatorElement = document.getElementById('campus-navigator');
    if (navigatorElement) {
      navigatorElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    generateNotifications();
  }, [userEmail]);

  return (
    <div className="w-80 h-full bg-background border-l border-border flex flex-col space-y-4 p-4 overflow-y-auto max-h-screen">
      {/* Weather Info Card */}
      <WeatherCard />

      {/* Smart Notifications */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span>AI Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {notifications.slice(0, 2).map((notification, index) => (
            <div key={index} className="flex space-x-3 p-3 bg-gradient-to-r from-violet-50 to-pink-50 rounded-lg border border-violet-100">
              <div className="text-xl animate-pulse">{notification.avatar}</div>
              <div className="flex-1">
                <p className="text-sm">{notification.text}</p>
                <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Activity Feed */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2">
            <Bell className="w-5 h-5" />
            <span>Recent Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {notifications.slice(2).map((notification, index) => (
            <div key={index} className="flex space-x-3 p-3 bg-muted rounded-lg hover:bg-accent transition-colors">
              <div className="text-lg">{notification.avatar}</div>
              <div className="flex-1">
                <p className="text-sm">{notification.text}</p>
                <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Campus Navigator */}
      <div id="campus-navigator">
        <CampusNavigatorSimple />
      </div>
    </div>
  );
}