// Google Gemini API Configuration
export const GEMINI_CONFIG = {
  // Replace with your actual Google Gemini API key or set via localStorage
  // Get your API key from: https://makersuite.google.com/app/apikey
  get API_KEY() {
    if (typeof window !== 'undefined') {
      const storedKey = localStorage.getItem('gemini_api_key');
      if (storedKey) return storedKey;
    }
    return 'YOUR_GEMINI_API_KEY';
  },
  
  // API endpoints
  API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
  
  // Model configuration
  MODEL_CONFIG: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 1024,
  },
  
  // Safety settings
  SAFETY_SETTINGS: [
    {
      category: 'HARM_CATEGORY_HARASSMENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE'
    },
    {
      category: 'HARM_CATEGORY_HATE_SPEECH',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE'
    },
    {
      category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE'
    },
    {
      category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE'
    }
  ]
};

// Helper function to check if Gemini API is configured
export const isGeminiConfigured = (): boolean => {
  return GEMINI_CONFIG.API_KEY !== 'YOUR_GEMINI_API_KEY';
};

// Campus context for AI recommendations
export const CAMPUS_CONTEXT = {
  LOCATIONS: [
    'Main Library - study rooms, books, research materials',
    'Science Building - physics, chemistry, biology labs',
    'Computer Lab - programming, software development',
    'Student Center - food court, student services, events',
    'Gymnasium - sports facilities, fitness center',
    'Dormitory A & B - student housing',
    'Parking Lot - vehicle parking'
  ],
  
  ACADEMIC_SCHEDULE: [
    'Morning classes: 8:00 AM - 12:00 PM',
    'Afternoon classes: 1:00 PM - 5:00 PM',
    'Evening classes: 6:00 PM - 9:00 PM',
    'Library hours: 7:00 AM - 10:00 PM',
    'Lab access: 9:00 AM - 6:00 PM'
  ],
  
  SERVICES: [
    'Academic advising',
    'Career counseling',
    'Health services',
    'Food services',
    'Transportation',
    'IT support'
  ]
};