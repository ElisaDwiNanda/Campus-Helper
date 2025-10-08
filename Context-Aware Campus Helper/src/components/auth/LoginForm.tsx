import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

interface LoginFormProps {
  onLogin: (email: string) => void;
  onSwitchToRegister: () => void;
}

export function LoginForm({ onLogin, onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Simple validation
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
    const user = users[email];

    if (!user) {
      setError('User not found. Please register first.');
      return;
    }

    if (user.password !== password) {
      setError('Invalid password');
      return;
    }

    onLogin(email);
  };

  const handleDemoLogin = () => {
    const demoEmail = 'demo@campus.com';
    // Create demo user if it doesn't exist
    const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
    if (!users[demoEmail]) {
      users[demoEmail] = {
        name: 'Demo Student',
        email: demoEmail,
        password: 'demo123',
        avatar: null
      };
      localStorage.setItem('campus_users', JSON.stringify(users));
      
      // Create demo data
      createDemoData(demoEmail);
    }
    onLogin(demoEmail);
  };

  const createDemoData = (email: string) => {
    // Demo events
    const demoEvents = [
      {
        id: '1',
        title: 'Computer Science Lecture',
        category: 'class',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        location: 'Room 101',
        color: '#3b82f6'
      },
      {
        id: '2',
        title: 'Math Assignment Due',
        category: 'assignment',
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        time: '23:59',
        location: 'Online',
        color: '#ef4444'
      }
    ];
    
    // Demo tasks
    const demoTasks = [
      {
        id: '1',
        title: 'Complete React Project',
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Study for Midterm',
        completed: false,
        createdAt: new Date().toISOString()
      }
    ];
    
    // Demo notes
    const demoNotes = [
      {
        id: '1',
        title: 'Lecture Notes',
        content: 'Important concepts from today\'s lecture...',
        createdAt: new Date().toISOString()
      }
    ];

    localStorage.setItem(`events_${email}`, JSON.stringify(demoEvents));
    localStorage.setItem(`tasks_${email}`, JSON.stringify(demoTasks));
    localStorage.setItem(`notes_${email}`, JSON.stringify(demoNotes));
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Campus Helper Login</CardTitle>
        <CardDescription>Access your personalized campus dashboard</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-destructive">{error}</p>}
          <Button type="submit" className="w-full">Login</Button>
        </form>
        
        <div className="space-y-2">
          <Button variant="outline" onClick={handleDemoLogin} className="w-full">
            Try Demo Account
          </Button>
          <Button variant="ghost" onClick={onSwitchToRegister} className="w-full">
            Need an account? Register
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}