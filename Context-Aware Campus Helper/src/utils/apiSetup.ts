// API Setup utilities for Campus Helper

export interface APIConfig {
  googleMaps: {
    apiKey: string;
    isConfigured: boolean;
  };
  gemini: {
    apiKey: string;
    isConfigured: boolean;
  };
  openWeather: {
    apiKey: string;
    isConfigured: boolean;
  };
}

export function getStoredAPIKeys(): { googleMaps: string | null; gemini: string | null; openWeather: string | null } {
  if (typeof window === 'undefined') {
    return { googleMaps: null, gemini: null, openWeather: null };
  }
  
  return {
    googleMaps: localStorage.getItem('google_maps_api_key'),
    gemini: localStorage.getItem('gemini_api_key'),
    openWeather: localStorage.getItem('openweather_api_key')
  };
}

export function getAPIConfig(): APIConfig {
  const storedKeys = getStoredAPIKeys();
  
  return {
    googleMaps: {
      apiKey: storedKeys.googleMaps || 'YOUR_GOOGLE_MAPS_API_KEY',
      isConfigured: !!storedKeys.googleMaps && storedKeys.googleMaps !== 'YOUR_GOOGLE_MAPS_API_KEY'
    },
    gemini: {
      apiKey: storedKeys.gemini || 'YOUR_GEMINI_API_KEY',
      isConfigured: !!storedKeys.gemini && storedKeys.gemini !== 'YOUR_GEMINI_API_KEY'
    },
    openWeather: {
      apiKey: storedKeys.openWeather || 'YOUR_OPENWEATHER_API_KEY',
      isConfigured: !!storedKeys.openWeather && storedKeys.openWeather !== 'YOUR_OPENWEATHER_API_KEY'
    }
  };
}

export function updateGoogleMapsAPI(apiKey: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('google_maps_api_key', apiKey);
    window.location.reload();
  }
}

export function updateGeminiAPI(apiKey: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gemini_api_key', apiKey);
    window.location.reload();
  }
}

export function updateOpenWeatherAPI(apiKey: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('openweather_api_key', apiKey);
    window.location.reload();
  }
}

export const API_SETUP_INSTRUCTIONS = {
  googleMaps: {
    title: 'Google Maps Platform API',
    steps: [
      'Go to Google Cloud Console (https://console.developers.google.com/)',
      'Create a new project or select existing one',
      'Enable Maps JavaScript API, Places API, and Directions API',
      'Create credentials (API Key)',
      'Restrict the API key to your domain for security',
      'Copy the API key and paste it in the configuration'
    ],
    documentation: 'https://developers.google.com/maps/documentation'
  },
  gemini: {
    title: 'Google Gemini AI API',
    steps: [
      'Visit Google AI Studio (https://makersuite.google.com/app/apikey)',
      'Sign in with your Google account',
      'Click "Create API Key"',
      'Copy the generated API key',
      'Keep your API key secure and don\'t share it publicly'
    ],
    documentation: 'https://ai.google.dev/docs'
  },
  openWeather: {
    title: 'OpenWeatherMap API',
    steps: [
      'Visit OpenWeatherMap (https://openweathermap.org/api)',
      'Sign up for a free account',
      'Go to API Keys section in your account',
      'Copy your default API key or create a new one',
      'Free tier includes 1,000 API calls per day',
      'It may take a few hours for the API key to activate'
    ],
    documentation: 'https://openweathermap.org/api'
  }
};