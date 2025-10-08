import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

import { Clock, Battery, BookOpen } from 'lucide-react';
import { formatDateString } from '../../utils/dateUtils';
import { CampusNavigatorSimple } from '../CampusNavigatorSimple';
import { AIRecommendations } from '../AIRecommendations';
import { NotificationBanner } from '../NotificationBanner';
import { WeatherCard } from '../WeatherCard';
import { notificationService } from '../../utils/notificationService';

interface HomePageProps {
  userEmail: string;
  onPageChange?: (page: string) => void;
}

export function HomePage({ userEmail, onPageChange }: HomePageProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryCharging, setBatteryCharging] = useState<boolean>(false);
  const [nextClass, setNextClass] = useState<string | null>(null);

  // Get next class from schedule
  const getNextClass = () => {
    let events = JSON.parse(localStorage.getItem(`events_${userEmail}`) || '[]');
    
    // If no events exist, they would have been created in the main useEffect
    // So we can safely read from localStorage again
    if (events.length === 0) {
      events = JSON.parse(localStorage.getItem(`events_${userEmail}`) || '[]');
    }
    const now = new Date();
    const today = formatDateString(now);
    
    const todayEvents = events.filter((event: any) => event.date === today);
    
    if (todayEvents.length > 0) {
      const nextEvent = todayEvents.find((event: any) => {
        const eventTime = new Date(`${event.date}T${event.time}`);
        return eventTime > now;
      });
      
      if (nextEvent) {
        const eventTime = new Date(`${nextEvent.date}T${nextEvent.time}`);
        const diff = eventTime.getTime() - now.getTime();
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 60) {
          setNextClass(`${nextEvent.title} in ${minutes} minutes`);
        } else {
          const hours = Math.floor(minutes / 60);
          setNextClass(`${nextEvent.title} in ${hours}h ${minutes % 60}m`);
        }
      } else {
        setNextClass('No more classes today');
      }
    } else {
      setNextClass('No classes scheduled today');
    }
  };

  // Battery API
  const getBatteryInfo = async () => {
    if ('getBattery' in navigator) {
      try {
        const battery = await (navigator as any).getBattery();
        setBatteryLevel(Math.round(battery.level * 100));
        setBatteryCharging(battery.charging);
        
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100));
        });
        
        battery.addEventListener('chargingchange', () => {
          setBatteryCharging(battery.charging);
        });
      } catch (error) {
        console.log('Battery API not available');
        setBatteryLevel(85); // Mock value
      }
    } else {
      setBatteryLevel(85); // Mock value for browsers without Battery API
    }
  };



  useEffect(() => {
    getBatteryInfo();
    
    // Add a small delay to ensure localStorage is populated before getting next class
    setTimeout(getNextClass, 100);

    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Update next class every minute
    const classInterval = setInterval(getNextClass, 60000);

    // Handle navigation to campus map
    const handleNavigateToCampusMap = () => {
      if (onPageChange) {
        onPageChange('campus');
      }
    };

    window.addEventListener('navigate-to-campus-map', handleNavigateToCampusMap);

    return () => {
      clearInterval(timeInterval);
      clearInterval(classInterval);
      window.removeEventListener('navigate-to-campus-map', handleNavigateToCampusMap);
    };
  }, [userEmail, onPageChange]);

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Notification Banner */}
      <NotificationBanner />
      
      {/* AI Recommendations */}
      <AIRecommendations userEmail={userEmail} />

      {/* Weather Card - Mobile friendly */}
      <div className="block xl:hidden">
        <WeatherCard />
      </div>

      {/* Quick Status Bar */}
      <Card className="bg-gradient-to-r from-violet-50 to-purple-50 border-violet-100">
        <CardContent className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Campus Helper Active</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>🌐 Online</span>
            <span>🔔 Reminders {notificationService.getSettings().enabled ? 'On' : 'Off'}</span>
            <span>📱 {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </CardContent>
      </Card>

      {/* Contextual Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">

        {/* Clock Card */}
        <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-100">
          <CardContent className="p-3 sm:p-4 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-cyan-500 animate-pulse" />
            <h4>Time</h4>
            <p className="font-semibold text-cyan-600">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-muted-foreground text-sm">
              {currentTime.toLocaleDateString()}
            </p>
          </CardContent>
        </Card>

        {/* Battery Card */}
        <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-100">
          <CardContent className="p-3 sm:p-4 text-center">
            <Battery className={`w-8 h-8 mx-auto mb-2 ${batteryCharging ? 'text-emerald-500 animate-pulse' : 'text-emerald-400'}`} />
            <h4>Battery</h4>
            <p className="font-semibold text-emerald-600">{batteryLevel !== null ? `${batteryLevel}%` : 'N/A'}</p>
            <p className="text-muted-foreground text-sm">
              {batteryCharging ? '⚡ Charging' : '🔋 On Battery'}
            </p>
          </CardContent>
        </Card>

        {/* Next Class Card */}
        <Card className="bg-gradient-to-br from-violet-50 to-purple-50 border-violet-100">
          <CardContent className="p-3 sm:p-4 text-center">
            <BookOpen className="w-8 h-8 mx-auto mb-2 text-violet-500 animate-[float_3s_ease-in-out_infinite]" />
            <h4>Next Class</h4>
            <p className="text-sm font-medium text-violet-600">{nextClass || '📚 Loading...'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Schedule Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <SchedulePreview userEmail={userEmail} />
        </CardContent>
      </Card>

      {/* Campus Navigator - Simple Version */}
      <CampusNavigatorSimple onPageChange={onPageChange} />
    </div>
  );
}

function SchedulePreview({ userEmail }: { userEmail: string }) {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    let savedEvents = JSON.parse(localStorage.getItem(`events_${userEmail}`) || '[]');
    
    // Migrate existing events to use proper date formatting
    if (savedEvents.length > 0) {
      savedEvents = savedEvents.map((event: any) => {
        // Check if the date needs migration (contains 'T' from ISO string)
        if (event.date && event.date.includes('T')) {
          const oldDate = new Date(event.date);
          event.date = formatDateString(oldDate);
        }
        return event;
      });
      localStorage.setItem(`events_${userEmail}`, JSON.stringify(savedEvents));
    }
    
    // If no events exist, create demo data (same as SchedulePage)
    if (savedEvents.length === 0) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      
      const CATEGORY_COLORS = {
        class: '#3b82f6',
        assignment: '#ef4444', 
        exam: '#f59e0b',
        meeting: '#8b5cf6',
        other: '#6b7280'
      };
      


      const demoEvents = [
        {
          id: 'demo-1',
          title: 'Data Structures & Algorithms',
          category: 'class',
          date: formatDateString(today),
          time: '09:00',
          location: 'Room A201',
          color: CATEGORY_COLORS.class
        },
        {
          id: 'demo-2',
          title: 'Database Assignment Due',
          category: 'assignment',
          date: formatDateString(tomorrow),
          time: '23:59',
          location: 'Online Submission',
          color: CATEGORY_COLORS.assignment
        },
        {
          id: 'demo-3',
          title: 'Software Engineering',
          category: 'class',
          date: formatDateString(today),
          time: '14:00',
          location: 'Room B105',
          color: CATEGORY_COLORS.class
        },
        {
          id: 'demo-4',
          title: 'Final Exam - Web Development',
          category: 'exam',
          date: formatDateString(nextWeek),
          time: '10:00',
          location: 'Exam Hall 1',
          color: CATEGORY_COLORS.exam
        },
        {
          id: 'demo-5',
          title: 'Study Group Meeting',
          category: 'meeting',
          date: formatDateString(tomorrow),
          time: '16:00',
          location: 'Library Study Room 3',
          color: CATEGORY_COLORS.meeting
        }
      ];
      
      savedEvents = demoEvents;
      localStorage.setItem(`events_${userEmail}`, JSON.stringify(demoEvents));
    }
    
    const today = formatDateString(new Date());
    const todayEvents = savedEvents.filter((event: any) => event.date === today);
    setEvents(todayEvents);
  }, [userEmail]);

  if (events.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No events scheduled for today</p>
        <p className="text-sm">Add some events to your schedule to see them here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div
          key={event.id}
          className="flex items-center space-x-3 p-3 rounded-lg border"
          style={{ borderLeftColor: event.color, borderLeftWidth: '4px' }}
        >
          <div className="flex-1">
            <h4>{event.title}</h4>
            <div className="text-sm text-muted-foreground">
              <span>{event.time}</span>
              {event.location && (
                <>
                  <span> • </span>
                  <button
                    onClick={() => {
                      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
                      window.open(mapsUrl, '_blank');
                    }}
                    className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                  >
                    {event.location}
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="text-sm text-muted-foreground capitalize">
            {event.category}
          </div>
        </div>
      ))}
    </div>
  );
}