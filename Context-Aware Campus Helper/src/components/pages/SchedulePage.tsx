import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Plus, Calendar, Clock, MapPin, Tag } from 'lucide-react';
import { formatDateString } from '../../utils/dateUtils';

interface SchedulePageProps {
  userEmail: string;
}

interface Event {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  color: string;
}

const CATEGORY_COLORS = {
  class: '#3b82f6',
  assignment: '#ef4444', 
  exam: '#f59e0b',
  meeting: '#8b5cf6',
  other: '#6b7280'
};

export function SchedulePage({ userEmail }: SchedulePageProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'class',
    date: '',
    time: '',
    location: '',
  });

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
    
    // If no events exist, create demo data
    if (savedEvents.length === 0) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      


      const demoEvents: Event[] = [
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
    
    setEvents(savedEvents);
  }, [userEmail]);

  const saveEvents = (updatedEvents: Event[]) => {
    setEvents(updatedEvents);
    localStorage.setItem(`events_${userEmail}`, JSON.stringify(updatedEvents));
  };

  const addEvent = () => {
    if (!newEvent.title || !newEvent.date || !newEvent.time) return;

    const event: Event = {
      id: Date.now().toString(),
      title: newEvent.title,
      category: newEvent.category,
      date: newEvent.date,
      time: newEvent.time,
      location: newEvent.location,
      color: CATEGORY_COLORS[newEvent.category as keyof typeof CATEGORY_COLORS],
    };

    saveEvents([...events, event]);
    setNewEvent({ title: '', category: 'class', date: '', time: '', location: '' });
    setIsAddingEvent(false);
  };

  const deleteEvent = (id: string) => {
    saveEvents(events.filter(event => event.id !== id));
  };

  const getEventsForDate = (date: Date) => {
    const dateString = formatDateString(date);
    return events.filter(event => event.date === dateString);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const currentDay = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  const navigateDay = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  const getWeekDays = (date: Date) => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const renderMonthView = () => {
    const days = getDaysInMonth(currentDate);
    const isCurrentMonth = (date: Date) => date.getMonth() === currentDate.getMonth();
    
    return (
      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center font-medium text-muted-foreground">
            {day}
          </div>
        ))}
        {days.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isToday = day.toDateString() === new Date().toDateString();
          
          return (
            <div
              key={index}
              className={`min-h-24 p-1 border ${
                isCurrentMonth(day) ? 'bg-background' : 'bg-muted/50'
              } ${isToday ? 'bg-primary/10 border-primary' : 'border-border'}`}
            >
              <div className={`text-sm ${isCurrentMonth(day) ? 'text-foreground' : 'text-muted-foreground'}`}>
                {day.getDate()}
              </div>
              <div className="space-y-1">
                {dayEvents.slice(0, 2).map((event) => (
                  <div
                    key={event.id}
                    className="text-xs p-1 rounded text-white truncate cursor-pointer hover:opacity-80"
                    style={{ backgroundColor: event.color }}
                    title={`${event.title} at ${event.time}${event.location ? ` - ${event.location}` : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (event.location) {
                        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
                        window.open(mapsUrl, '_blank');
                      }
                    }}
                  >
                    {event.title}
                    {event.location && <span className="ml-1">📍</span>}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div className="text-xs text-muted-foreground">
                    +{dayEvents.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekDays = getWeekDays(currentDate);
    
    return (
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => {
          const dayEvents = getEventsForDate(day);
          const isToday = day.toDateString() === new Date().toDateString();
          
          return (
            <div key={day.getTime()} className="border rounded-lg">
              <div className={`p-2 text-center border-b ${isToday ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                <div className="text-sm font-medium">
                  {day.toLocaleDateString('en', { weekday: 'short' })}
                </div>
                <div className="text-lg">
                  {day.getDate()}
                </div>
              </div>
              <div className="p-2 space-y-2 min-h-48">
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-2 rounded text-white text-sm"
                    style={{ backgroundColor: event.color }}
                  >
                    <div className="font-medium">{event.title}</div>
                    <div className="text-xs opacity-90">{event.time}</div>
                    {event.location && (
                      <div 
                        className="text-xs opacity-90 cursor-pointer hover:underline"
                        onClick={() => {
                          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
                          window.open(mapsUrl, '_blank');
                        }}
                      >
                        📍 {event.location}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDate(currentDate).sort((a, b) => a.time.localeCompare(b.time));
    
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-xl font-medium">
            {currentDate.toLocaleDateString('en', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h3>
        </div>
        
        <div className="space-y-3">
          {dayEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No events scheduled for this day</p>
            </div>
          ) : (
            dayEvents.map((event) => (
              <Card key={event.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: event.color }}
                        />
                        <h4>{event.title}</h4>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4" />
                          <span>{event.time}</span>
                        </div>
                        {event.location && (
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4" />
                            <button
                              onClick={() => {
                                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
                                window.open(mapsUrl, '_blank');
                              }}
                              className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                            >
                              {event.location}
                            </button>
                          </div>
                        )}
                        <div className="flex items-center space-x-2">
                          <Tag className="w-4 h-4" />
                          <span className="capitalize">{event.category}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteEvent(event.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1>Schedule</h1>
          <p className="text-sm text-muted-foreground mt-1">
            🔔 You'll receive reminders before each class starts
          </p>
        </div>
        <Dialog open={isAddingEvent} onOpenChange={setIsAddingEvent}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Event</DialogTitle>
              <DialogDescription>
                Create a new event for your schedule. Fill in the details below.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="Event title"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={newEvent.category} onValueChange={(value) => setNewEvent({ ...newEvent, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="class">Class</SelectItem>
                    <SelectItem value="assignment">Assignment</SelectItem>
                    <SelectItem value="exam">Exam</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  placeholder="Event location (optional)"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsAddingEvent(false)}>
                  Cancel
                </Button>
                <Button onClick={addEvent}>Add Event</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {viewMode === 'month' && currentDate.toLocaleDateString('en', { month: 'long', year: 'numeric' })}
              {viewMode === 'week' && `Week of ${currentDate.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`}
              {viewMode === 'day' && currentDate.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (viewMode === 'month') navigateMonth('prev');
                  else if (viewMode === 'week') navigateWeek('prev');
                  else navigateDay('prev');
                }}
              >
                ←
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date())}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (viewMode === 'month') navigateMonth('next');
                  else if (viewMode === 'week') navigateWeek('next');
                  else navigateDay('next');
                }}
              >
                →
              </Button>
            </div>
          </div>
          <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as any)}>
            <TabsList>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="day">Day</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {viewMode === 'month' && renderMonthView()}
          {viewMode === 'week' && renderWeekView()}
          {viewMode === 'day' && renderDayView()}
        </CardContent>
      </Card>
    </div>
  );
}