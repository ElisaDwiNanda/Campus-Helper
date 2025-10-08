import { GEMINI_CONFIG, isGeminiConfigured, CAMPUS_CONTEXT } from './geminiConfig';

interface UserActivity {
  lastLoginTime: string;
  todayEvents: any[];
  completedTasks: number;
  totalTasks: number;
  recentNotes: any[];
  currentHour: number;
  dayOfWeek: string;
}

interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'academic' | 'wellness' | 'productivity' | 'social' | 'navigation';
  backgroundColor: string;
  animation: 'pulse' | 'bounce' | 'float' | 'glow' | 'gradient';
  priority: number;
}

export class AIService {
  private static instance: AIService;
  private lastRecommendationDate: string | null = null;
  private cachedRecommendations: AIRecommendation[] = [];

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  private getUserActivity(userEmail: string): UserActivity {
    const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
    const events = JSON.parse(localStorage.getItem(`events_${userEmail}`) || '[]');
    const tasks = JSON.parse(localStorage.getItem(`tasks_${userEmail}`) || '[]');
    const notes = JSON.parse(localStorage.getItem(`notes_${userEmail}`) || '[]');
    
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const todayEvents = events.filter((event: any) => event.date === today);
    const completedTasks = tasks.filter((task: any) => task.completed).length;
    
    return {
      lastLoginTime: users[userEmail]?.lastLogin || now.toISOString(),
      todayEvents,
      completedTasks,
      totalTasks: tasks.length,
      recentNotes: notes.slice(-3),
      currentHour: now.getHours(),
      dayOfWeek: now.toLocaleDateString('en-US', { weekday: 'long' })
    };
  }

  private async callGeminiAPI(prompt: string): Promise<string> {
    if (!isGeminiConfigured()) {
      throw new Error('Gemini API not configured');
    }

    try {
      const response = await fetch(`${GEMINI_CONFIG.API_URL}?key=${GEMINI_CONFIG.API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: GEMINI_CONFIG.MODEL_CONFIG,
          safetySettings: GEMINI_CONFIG.SAFETY_SETTINGS
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates[0]?.content?.parts[0]?.text || '';
    } catch (error) {
      console.error('Gemini API call failed:', error);
      throw error;
    }
  }

  private createContextualPrompt(userActivity: UserActivity, userName: string): string {
    return `
You are an AI assistant for a campus helper app. Generate 3 personalized recommendations for a student named ${userName}.

Current Context:
- Time: ${userActivity.currentHour}:00 on ${userActivity.dayOfWeek}
- Today's events: ${userActivity.todayEvents.length} scheduled
- Task completion: ${userActivity.completedTasks}/${userActivity.totalTasks}
- Recent activity: ${userActivity.recentNotes.length} notes created recently

Campus Information:
- Locations: ${CAMPUS_CONTEXT.LOCATIONS.join(', ')}
- Schedule: ${CAMPUS_CONTEXT.ACADEMIC_SCHEDULE.join(', ')}
- Services: ${CAMPUS_CONTEXT.SERVICES.join(', ')}

Generate exactly 3 recommendations in this JSON format:
[
  {
    "title": "Short engaging title",
    "description": "Helpful 1-2 sentence description",
    "category": "academic|wellness|productivity|social|navigation",
    "icon": "single emoji that fits the recommendation"
  }
]

Make recommendations:
1. Time-appropriate (morning: energy/planning, afternoon: focus/breaks, evening: review/relax)
2. Contextual to their current academic situation
3. Actionable and specific to campus life
4. Varied in category (don't repeat same category)

Return only the JSON array, no other text.
    `;
  }

  private generateFallbackRecommendations(userActivity: UserActivity, userName: string): AIRecommendation[] {
    const timeBasedRecommendations = this.getTimeBasedRecommendations(userActivity, userName);
    const activityBasedRecommendations = this.getActivityBasedRecommendations(userActivity);
    const generalRecommendations = this.getGeneralRecommendations();

    const allRecommendations = [
      ...timeBasedRecommendations,
      ...activityBasedRecommendations,
      ...generalRecommendations
    ];

    // Sort by priority and return top 3
    return allRecommendations
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 3)
      .map((rec, index) => ({
        ...rec,
        id: `fallback-${Date.now()}-${index}`
      }));
  }

  private getTimeBasedRecommendations(userActivity: UserActivity, userName: string): AIRecommendation[] {
    const hour = userActivity.currentHour;

    if (hour >= 6 && hour < 10) {
      return [
        {
          id: 'morning-energy',
          title: `Good morning, ${userName}!`,
          description: 'Start your day with a quick review of today\'s schedule and grab a healthy breakfast.',
          icon: '🌅',
          category: 'wellness',
          backgroundColor: 'from-orange-100 to-yellow-100',
          animation: 'glow',
          priority: 9
        },
        {
          id: 'morning-prep',
          title: 'Prepare for Success',
          description: 'Review your notes from yesterday before today\'s first lecture.',
          icon: '📚',
          category: 'academic',
          backgroundColor: 'from-blue-100 to-cyan-100',
          animation: 'pulse',
          priority: 8
        }
      ];
    } else if (hour >= 10 && hour < 14) {
      return [
        {
          id: 'midday-focus',
          title: 'Peak Focus Time',
          description: 'This is your peak concentration hour. Tackle challenging assignments now.',
          icon: '🎯',
          category: 'productivity',
          backgroundColor: 'from-green-100 to-emerald-100',
          animation: 'bounce',
          priority: 9
        }
      ];
    } else if (hour >= 14 && hour < 18) {
      return [
        {
          id: 'afternoon-break',
          title: 'Take a Strategic Break',
          description: 'You\'ve been working hard. Take a 15-minute walk around campus.',
          icon: '🚶‍♂️',
          category: 'wellness',
          backgroundColor: 'from-purple-100 to-pink-100',
          animation: 'float',
          priority: 8
        }
      ];
    } else if (hour >= 18 && hour < 22) {
      return [
        {
          id: 'evening-review',
          title: 'Evening Review Session',
          description: 'Perfect time to review today\'s learning and prepare for tomorrow.',
          icon: '📖',
          category: 'academic',
          backgroundColor: 'from-indigo-100 to-purple-100',
          animation: 'glow',
          priority: 8
        }
      ];
    } else {
      return [
        {
          id: 'rest-reminder',
          title: 'Time to Rest',
          description: 'Get quality sleep tonight. Your brain consolidates learning during rest.',
          icon: '😴',
          category: 'wellness',
          backgroundColor: 'from-slate-100 to-gray-100',
          animation: 'pulse',
          priority: 9
        }
      ];
    }
  }

  private getActivityBasedRecommendations(userActivity: UserActivity): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    if (userActivity.todayEvents.length > 3) {
      recommendations.push({
        id: 'busy-day',
        title: 'Busy Day Management',
        description: 'You have a packed schedule. Use the campus navigator to plan optimal routes.',
        icon: '🗺️',
        category: 'navigation',
        backgroundColor: 'from-amber-100 to-orange-100',
        animation: 'bounce',
        priority: 7
      });
    }

    if (userActivity.completedTasks / userActivity.totalTasks < 0.5 && userActivity.totalTasks > 0) {
      recommendations.push({
        id: 'task-motivation',
        title: 'Task Momentum',
        description: 'You\'re halfway there! Complete 2 more tasks to build positive momentum.',
        icon: '✅',
        category: 'productivity',
        backgroundColor: 'from-green-100 to-lime-100',
        animation: 'pulse',
        priority: 8
      });
    }

    if (userActivity.recentNotes.length === 0) {
      recommendations.push({
        id: 'note-taking',
        title: 'Capture Ideas',
        description: 'Start a quick note about today\'s key insights. Future you will thank you!',
        icon: '💡',
        category: 'productivity',
        backgroundColor: 'from-yellow-100 to-amber-100',
        animation: 'glow',
        priority: 6
      });
    }

    return recommendations;
  }

  private getGeneralRecommendations(): AIRecommendation[] {
    return [
      {
        id: 'library-visit',
        title: 'Library Study Session',
        description: 'The library has quiet study spaces perfect for deep focus work.',
        icon: '📚',
        category: 'academic',
        backgroundColor: 'from-blue-100 to-indigo-100',
        animation: 'float',
        priority: 5
      },
      {
        id: 'student-center',
        title: 'Social Break',
        description: 'Visit the student center to connect with classmates and recharge.',
        icon: '👥',
        category: 'social',
        backgroundColor: 'from-pink-100 to-rose-100',
        animation: 'bounce',
        priority: 5
      },
      {
        id: 'gym-visit',
        title: 'Physical Activity',
        description: 'A quick workout at the gymnasium can boost your energy and mood.',
        icon: '💪',
        category: 'wellness',
        backgroundColor: 'from-red-100 to-pink-100',
        animation: 'pulse',
        priority: 6
      }
    ];
  }

  private shouldGenerateNewRecommendations(): boolean {
    const today = new Date().toISOString().split('T')[0];
    return this.lastRecommendationDate !== today || this.cachedRecommendations.length === 0;
  }

  public async generateRecommendations(userEmail: string): Promise<AIRecommendation[]> {
    if (!this.shouldGenerateNewRecommendations()) {
      return this.cachedRecommendations;
    }

    const users = JSON.parse(localStorage.getItem('campus_users') || '{}');
    const userName = users[userEmail]?.name || 'Student';
    const userActivity = this.getUserActivity(userEmail);

    try {
      if (isGeminiConfigured()) {
        const prompt = this.createContextualPrompt(userActivity, userName);
        const aiResponse = await this.callGeminiAPI(prompt);
        
        try {
          const aiRecommendations = JSON.parse(aiResponse);
          
          if (Array.isArray(aiRecommendations) && aiRecommendations.length >= 3) {
            this.cachedRecommendations = aiRecommendations.slice(0, 3).map((rec: any, index: number) => ({
              id: `ai-${Date.now()}-${index}`,
              title: rec.title || 'AI Recommendation',
              description: rec.description || 'AI generated recommendation for you.',
              icon: rec.icon || '🤖',
              category: rec.category || 'productivity',
              backgroundColor: this.getCategoryBackground(rec.category),
              animation: this.getCategoryAnimation(rec.category),
              priority: 10
            }));
            
            this.lastRecommendationDate = new Date().toISOString().split('T')[0];
            return this.cachedRecommendations;
          }
        } catch (parseError) {
          console.warn('Failed to parse AI response, using fallback');
        }
      }
    } catch (error) {
      console.warn('AI service failed, using fallback recommendations:', error);
    }

    // Fallback to smart rule-based recommendations
    this.cachedRecommendations = this.generateFallbackRecommendations(userActivity, userName);
    this.lastRecommendationDate = new Date().toISOString().split('T')[0];
    
    return this.cachedRecommendations;
  }

  private getCategoryBackground(category: string): string {
    const backgrounds = {
      academic: 'from-violet-100 via-purple-50 to-indigo-100',
      wellness: 'from-emerald-100 via-green-50 to-teal-100',
      productivity: 'from-pink-100 via-rose-50 to-fuchsia-100',
      social: 'from-cyan-100 via-sky-50 to-blue-100',
      navigation: 'from-amber-100 via-yellow-50 to-orange-100'
    };
    return backgrounds[category as keyof typeof backgrounds] || 'from-slate-100 via-gray-50 to-zinc-100';
  }

  private getCategoryAnimation(category: string): 'pulse' | 'bounce' | 'float' | 'glow' | 'gradient' {
    const animations = {
      academic: 'pulse',
      wellness: 'float',
      productivity: 'bounce',
      social: 'glow',
      navigation: 'gradient'
    };
    return animations[category as keyof typeof animations] || 'pulse';
  }
}

export const aiService = AIService.getInstance();