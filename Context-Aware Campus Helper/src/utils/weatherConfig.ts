// Weather API Configuration using OpenWeatherMap
export const getWeatherApiKey = (): string | null => {
  return localStorage.getItem('openweather_api_key');
};

export const setWeatherApiKey = (apiKey: string): void => {
  localStorage.setItem('openweather_api_key', apiKey);
};

export interface WeatherData {
  temperature: number;
  description: string;
  icon: string;
  city: string;
  humidity: number;
  windSpeed: number;
}

export const fetchWeatherByLocation = async (
  latitude: number,
  longitude: number
): Promise<WeatherData | null> => {
  const apiKey = getWeatherApiKey();
  
  if (!apiKey) {
    console.log('Weather API key not configured');
    return null;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`
    );

    if (!response.ok) {
      throw new Error('Weather API request failed');
    }

    const data = await response.json();

    return {
      temperature: Math.round(data.main.temp),
      description: data.weather[0].main,
      icon: data.weather[0].icon,
      city: data.name,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
    };
  } catch (error) {
    console.error('Failed to fetch weather:', error);
    return null;
  }
};

export const getUserLocation = (): Promise<{ latitude: number; longitude: number }> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      }
    );
  });
};

// Weather icon mapping to emoji/lucide icons
export const getWeatherEmoji = (description: string): string => {
  const lowerDesc = description.toLowerCase();
  
  if (lowerDesc.includes('clear') || lowerDesc.includes('sunny')) return '☀️';
  if (lowerDesc.includes('cloud')) return '☁️';
  if (lowerDesc.includes('rain')) return '🌧️';
  if (lowerDesc.includes('drizzle')) return '🌦️';
  if (lowerDesc.includes('thunder') || lowerDesc.includes('storm')) return '⛈️';
  if (lowerDesc.includes('snow')) return '❄️';
  if (lowerDesc.includes('mist') || lowerDesc.includes('fog')) return '🌫️';
  if (lowerDesc.includes('haze')) return '🌁';
  
  return '🌤️';
};

export const getWeatherColor = (description: string): string => {
  const lowerDesc = description.toLowerCase();
  
  if (lowerDesc.includes('clear') || lowerDesc.includes('sunny')) {
    return 'from-amber-50 to-orange-50 border-amber-100';
  }
  if (lowerDesc.includes('cloud')) {
    return 'from-gray-50 to-slate-50 border-gray-100';
  }
  if (lowerDesc.includes('rain') || lowerDesc.includes('drizzle')) {
    return 'from-blue-50 to-cyan-50 border-blue-100';
  }
  if (lowerDesc.includes('thunder') || lowerDesc.includes('storm')) {
    return 'from-purple-50 to-indigo-50 border-purple-100';
  }
  if (lowerDesc.includes('snow')) {
    return 'from-blue-50 to-sky-50 border-blue-100';
  }
  
  return 'from-amber-50 to-orange-50 border-amber-100';
};
