import React, { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { MapPin, RefreshCw, AlertCircle, Thermometer, Navigation } from 'lucide-react';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';

interface WeatherData {
  temperature: number;
  description: string;
  symbol: string;
  humidity?: number;
  windSpeed?: number;
  pressure?: number;
}

interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

export function WeatherCard() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  // Popular Indonesian cities for manual selection
  const popularCities = [
    { name: 'Palembang', lat: -2.9892, lon: 104.7565 },
    { name: 'Jakarta', lat: -6.2088, lon: 106.8456 },
    { name: 'Surabaya', lat: -7.2575, lon: 112.7521 },
    { name: 'Bandung', lat: -6.9175, lon: 107.6191 },
    { name: 'Medan', lat: 3.5952, lon: 98.6722 },
    { name: 'Yogyakarta', lat: -7.7956, lon: 110.3695 },
    { name: 'Denpasar', lat: -8.6705, lon: 115.2126 },
    { name: 'Makassar', lat: -5.1477, lon: 119.4327 },
    { name: 'Semarang', lat: -6.9665, lon: 110.4203 },
    { name: 'Malang', lat: -7.9666, lon: 112.6326 }
  ];

  // Weather condition mapping to descriptions and symbols
  const getWeatherInfo = (symbolCode: string) => {
    const weatherMap: Record<string, { description: string; symbol: string; gradient: string }> = {
      'clearsky_day': { description: 'Cerah', symbol: '☀️', gradient: 'from-yellow-200 to-orange-200' },
      'clearsky_night': { description: 'Cerah', symbol: '🌙', gradient: 'from-blue-900 to-purple-900' },
      'fair_day': { description: 'Cerah Berawan', symbol: '🌤️', gradient: 'from-blue-200 to-yellow-100' },
      'fair_night': { description: 'Cerah Berawan', symbol: '☁️', gradient: 'from-blue-800 to-gray-700' },
      'partlycloudy_day': { description: 'Berawan Sebagian', symbol: '⛅', gradient: 'from-blue-200 to-gray-200' },
      'partlycloudy_night': { description: 'Berawan Sebagian', symbol: '☁️', gradient: 'from-blue-800 to-gray-800' },
      'cloudy': { description: 'Berawan', symbol: '☁️', gradient: 'from-gray-200 to-gray-300' },
      'lightrainshowers_day': { description: 'Hujan Ringan', symbol: '🌦️', gradient: 'from-blue-300 to-gray-300' },
      'lightrainshowers_night': { description: 'Hujan Ringan', symbol: '🌧️', gradient: 'from-blue-800 to-gray-800' },
      'rainshowers_day': { description: 'Hujan', symbol: '🌧️', gradient: 'from-blue-400 to-gray-400' },
      'rainshowers_night': { description: 'Hujan', symbol: '🌧️', gradient: 'from-blue-900 to-gray-900' },
      'heavyrainshowers_day': { description: 'Hujan Lebat', symbol: '⛈️', gradient: 'from-blue-600 to-gray-600' },
      'heavyrainshowers_night': { description: 'Hujan Lebat', symbol: '⛈️', gradient: 'from-blue-900 to-black' },
      'lightrain': { description: 'Gerimis', symbol: '🌦️', gradient: 'from-blue-200 to-gray-200' },
      'rain': { description: 'Hujan', symbol: '🌧️', gradient: 'from-blue-400 to-gray-400' },
      'heavyrain': { description: 'Hujan Lebat', symbol: '⛈️', gradient: 'from-blue-600 to-gray-600' },
      'fog': { description: 'Berkabut', symbol: '🌫️', gradient: 'from-gray-300 to-gray-400' },
      'snow': { description: 'Salju', symbol: '❄️', gradient: 'from-blue-100 to-white' },
      'sleet': { description: 'Hujan Es', symbol: '🌨️', gradient: 'from-blue-300 to-gray-300' },
    };

    return weatherMap[symbolCode] || { 
      description: 'Tidak Diketahui', 
      symbol: '🌡️', 
      gradient: 'from-blue-200 to-white' 
    };
  };

  // Get user's current location
  const getCurrentLocation = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation tidak didukung oleh browser ini'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(new Error('Akses lokasi ditolak oleh pengguna'));
              break;
            case error.POSITION_UNAVAILABLE:
              reject(new Error('Informasi lokasi tidak tersedia'));
              break;
            case error.TIMEOUT:
              reject(new Error('Timeout mendapatkan lokasi'));
              break;
            default:
              reject(new Error('Terjadi kesalahan yang tidak diketahui'));
              break;
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  };

  // Reverse geocoding to get city name (optional, using a free service)
  const getCityName = async (lat: number, lon: number): Promise<string> => {
    try {
      // Using OpenStreetMap Nominatim API (free, no API key required)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'CampusHelper/1.0'
          }
        }
      );
      
      if (!response.ok) throw new Error('Failed to get location info');
      
      const data = await response.json();
      
      return data.address?.city || 
             data.address?.town || 
             data.address?.village || 
             data.address?.county || 
             data.display_name?.split(',')[0] || 
             'Lokasi Tidak Diketahui';
    } catch (error) {
      console.warn('Failed to get city name:', error);
      return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    }
  };

  // Fetch weather data from met.no API
  const fetchWeatherData = async (lat: number, lon: number): Promise<WeatherData> => {
    try {
      const response = await fetch(
        `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`,
        {
          headers: {
            'User-Agent': 'CampusHelper/1.0 (https://campushelper.app)'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.properties?.timeseries?.length) {
        throw new Error('No weather data available');
      }

      const current = data.properties.timeseries[0];
      const instant = current.data?.instant?.details;
      const next1h = current.data?.next_1_hours;
      const next6h = current.data?.next_6_hours;
      
      if (!instant?.air_temperature) {
        throw new Error('Temperature data not available');
      }

      // Get symbol code for weather condition
      const symbolCode = next1h?.summary?.symbol_code || 
                        next6h?.summary?.symbol_code || 
                        'clearsky_day';

      const weatherInfo = getWeatherInfo(symbolCode);

      return {
        temperature: Math.round(instant.air_temperature),
        description: weatherInfo.description,
        symbol: weatherInfo.symbol,
        humidity: instant.relative_humidity ? Math.round(instant.relative_humidity) : undefined,
        windSpeed: instant.wind_speed ? Math.round(instant.wind_speed * 3.6) : undefined, // Convert m/s to km/h
        pressure: instant.air_pressure_at_sea_level ? Math.round(instant.air_pressure_at_sea_level) : undefined
      };
    } catch (error) {
      console.error('Weather fetch error:', error);
      throw error;
    }
  };

  // Load weather data with fallback location
  const loadWeatherDataWithFallback = async (lat?: number, lon?: number) => {
    try {
      setIsLoading(true);
      setError(null);

      let latitude = lat;
      let longitude = lon;

      // If no coordinates provided, try to get user location
      if (!latitude || !longitude) {
        try {
          const position = await getCurrentLocation();
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        } catch (locationError) {
          console.warn('Location access denied, using default location (Palembang)');
          // Default to Palembang, Indonesia (Universitas Sriwijaya area)
          latitude = -2.9892;
          longitude = 104.7565;
          
          // Show user-friendly message only if this is a manual retry
          if (locationError instanceof Error && locationError.message.includes('ditolak')) {
            toast.info('📍 Menggunakan lokasi default Palembang. Anda bisa memilih kota lain.');
          }
        }
      }

      // Get city name (optional, non-blocking)
      const cityPromise = getCityName(latitude, longitude);
      
      // Get weather data
      const weatherPromise = fetchWeatherData(latitude, longitude);

      // Wait for weather data (required)
      const weather = await weatherPromise;
      setWeatherData(weather);

      // Try to get city name, but don't fail if it doesn't work
      try {
        const city = await cityPromise;
        setLocationData({
          latitude,
          longitude,
          city
        });
      } catch (cityError) {
        console.warn('Could not get city name:', cityError);
        setLocationData({
          latitude,
          longitude,
          city: latitude === -2.9892 && longitude === 104.7565 ? 'Palembang' : `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`
        });
      }

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Weather loading error:', error);
      
      // If all else fails, show mock data
      if (!weatherData) {
        setWeatherData({
          temperature: 28,
          description: 'Cerah Berawan',
          symbol: '⛅',
          humidity: 70,
          windSpeed: 15,
          pressure: 1013
        });
        setLocationData({
          latitude: -2.9892,
          longitude: 104.7565,
          city: 'Palembang'
        });
        setLastUpdate(new Date());
      }
      
      setError(null); // Don't show error if we have fallback data
    } finally {
      setIsLoading(false);
    }
  };

  // Main function to load all weather and location data
  const loadWeatherData = () => loadWeatherDataWithFallback();

  // Handle manual city selection
  const handleCitySelect = (cityName: string) => {
    const city = popularCities.find(c => c.name === cityName);
    if (city) {
      // Save user preference
      localStorage.setItem('weather_preferred_location', JSON.stringify({
        name: city.name,
        lat: city.lat,
        lon: city.lon
      }));
      
      toast.success(`📍 Lokasi cuaca diubah ke ${city.name}`);
      loadWeatherDataWithFallback(city.lat, city.lon);
      setShowLocationPicker(false);
    }
  };

  // Load preferred location on startup
  const loadPreferredLocation = () => {
    try {
      const preferred = localStorage.getItem('weather_preferred_location');
      if (preferred) {
        const location = JSON.parse(preferred);
        loadWeatherDataWithFallback(location.lat, location.lon);
        return true;
      }
    } catch (error) {
      console.warn('Failed to load preferred location:', error);
    }
    return false;
  };

  // Format last update time
  const formatLastUpdate = () => {
    if (!lastUpdate) return '';
    const now = new Date();
    const diff = now.getTime() - lastUpdate.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Baru saja diperbarui';
    if (minutes === 1) return '1 menit yang lalu';
    if (minutes < 60) return `${minutes} menit yang lalu`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 jam yang lalu';
    return `${hours} jam yang lalu`;
  };

  // Auto-refresh every 5 minutes
  useEffect(() => {
    // Try to load preferred location first, fallback to GPS
    if (!loadPreferredLocation()) {
      loadWeatherData();
    }

    const interval = setInterval(() => {
      loadWeatherData();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get appropriate gradient based on weather condition
  const getBackgroundGradient = () => {
    if (!weatherData) return 'from-blue-200 to-white';
    
    // Find weather type based on symbol
    const weatherTypes = [
      'clearsky_day', 'clearsky_night', 'fair_day', 'fair_night',
      'partlycloudy_day', 'partlycloudy_night', 'cloudy',
      'lightrainshowers_day', 'lightrainshowers_night',
      'heavyrainshowers_day', 'heavyrainshowers_night',
      'lightrain', 'rain', 'heavyrain', 'lightsnow', 'snow', 'sleet'
    ];
    
    const matchingType = weatherTypes.find(type => 
      getWeatherInfo(type).symbol === weatherData.symbol
    );
    
    return getWeatherInfo(matchingType || 'clearsky_day').gradient;
  };



  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-3">
            <RefreshCw className="w-5 h-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Memuat data cuaca...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error && !weatherData) {
    return (
      <Card className="overflow-hidden border-destructive/50">
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto" />
            <div className="space-y-2">
              <p className="font-medium text-destructive">Gagal Memuat Cuaca</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <div className="flex flex-col space-y-2">
              <Button 
                onClick={loadWeatherData} 
                variant="outline" 
                size="sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Coba Lagi
              </Button>
              <Button 
                onClick={() => setShowLocationPicker(true)} 
                variant="outline" 
                size="sm"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Pilih Lokasi Manual
              </Button>
            </div>
            
            {showLocationPicker && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <p className="text-sm mb-3">Pilih kota untuk melihat cuaca:</p>
                <Select onValueChange={handleCitySelect}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih kota..." />
                  </SelectTrigger>
                  <SelectContent>
                    {popularCities.map((city) => (
                      <SelectItem key={city.name} value={city.name}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weatherData || !locationData) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Data cuaca tidak tersedia
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden relative">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getBackgroundGradient()} opacity-10`} />
      
      <CardContent className="p-6 relative">
        {/* Header with location and refresh */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            {locationData.latitude === -2.9892 && locationData.longitude === 104.7565 ? (
              <MapPin className="w-4 h-4 text-amber-500" title="Lokasi default" />
            ) : (
              <Navigation className="w-4 h-4 text-green-500" title="Lokasi GPS" />
            )}
            <span className="truncate max-w-[120px]">{locationData.city}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLocationPicker(!showLocationPicker)}
              className="h-8 w-8 p-0"
              title="Pilih lokasi"
            >
              <MapPin className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadWeatherData}
              className="h-8 w-8 p-0"
              title="Perbarui data cuaca"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Location Picker */}
        {showLocationPicker && (
          <div className="mb-4 p-3 bg-muted/50 rounded-lg border">
            <p className="text-sm mb-2 font-medium">Pilih lokasi cuaca:</p>
            <div className="space-y-2">
              <Select onValueChange={handleCitySelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih kota..." />
                </SelectTrigger>
                <SelectContent>
                  {popularCities.map((city) => (
                    <SelectItem key={city.name} value={city.name}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  localStorage.removeItem('weather_preferred_location');
                  toast.info('🧭 Beralih ke deteksi GPS otomatis');
                  loadWeatherData();
                  setShowLocationPicker(false);
                }}
              >
                <Navigation className="w-3 h-3 mr-1" />
                Gunakan GPS Saya
              </Button>
            </div>
          </div>
        )}

        {/* Main weather display */}
        <div className="text-center space-y-4">
          {/* Weather icon */}
          <div className="text-4xl animate-[float_4s_ease-in-out_infinite]">
            {weatherData.symbol}
          </div>

          {/* Temperature */}
          <div className="space-y-1">
            <div className="flex items-center justify-center space-x-2">
              <Thermometer className="w-6 h-6 text-primary" />
              <span className="text-4xl font-bold text-foreground">
                {weatherData.temperature}°C
              </span>
            </div>
            <p className="text-lg font-medium text-muted-foreground">
              {weatherData.description}
            </p>
          </div>

          {/* Additional weather info */}
          {(weatherData.humidity || weatherData.windSpeed || weatherData.pressure) && (
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/50">
              {weatherData.humidity && (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Kelembaban</p>
                  <p className="font-medium">{weatherData.humidity}%</p>
                </div>
              )}
              {weatherData.windSpeed && (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Angin</p>
                  <p className="font-medium">{weatherData.windSpeed} km/h</p>
                </div>
              )}
              {weatherData.pressure && (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Tekanan</p>
                  <p className="font-medium">{weatherData.pressure} hPa</p>
                </div>
              )}
            </div>
          )}

          {/* Last update time */}
          {lastUpdate && (
            <p className="text-xs text-muted-foreground pt-2">
              {formatLastUpdate()}
            </p>
          )}
        </div>

        {/* Animated weather particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-4 left-4 w-2 h-2 bg-white/30 rounded-full animate-[float_3s_ease-in-out_infinite]" />
          <div className="absolute top-8 right-6 w-1 h-1 bg-white/20 rounded-full animate-[float_4s_ease-in-out_infinite_0.5s]" />
          <div className="absolute bottom-8 left-6 w-1.5 h-1.5 bg-white/25 rounded-full animate-[float_3.5s_ease-in-out_infinite_1s]" />
          <div className="absolute bottom-4 right-4 w-1 h-1 bg-white/30 rounded-full animate-[float_2.5s_ease-in-out_infinite_1.5s]" />
        </div>
      </CardContent>
    </Card>
  );
}