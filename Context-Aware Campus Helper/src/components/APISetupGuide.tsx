import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  Settings, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  Eye, 
  EyeOff,
  RefreshCw,
  MapPin,
  Brain,
  Cloud
} from 'lucide-react';
import { API_SETUP_INSTRUCTIONS, getStoredAPIKeys, updateOpenWeatherAPI, updateGoogleMapsAPI, updateGeminiAPI } from '../utils/apiSetup';
import { toast } from 'sonner@2.0.3';

interface APISetupGuideProps {
  onClose?: () => void;
}

export function APISetupGuide({ onClose }: APISetupGuideProps) {
  const [apiConfig, setApiConfig] = useState<any>(null);
  const [showKeys, setShowKeys] = useState({ maps: false, gemini: false, weather: false });
  const [activeTab, setActiveTab] = useState('overview');
  const [apiKeys, setApiKeys] = useState({ maps: '', gemini: '', weather: '' });

  // Check API configuration status
  const refreshConfig = () => {
    const storedKeys = getStoredAPIKeys();
    const config = {
      googleMaps: {
        configured: storedKeys.googleMaps && storedKeys.googleMaps !== 'YOUR_GOOGLE_MAPS_API_KEY',
        status: storedKeys.googleMaps && storedKeys.googleMaps !== 'YOUR_GOOGLE_MAPS_API_KEY' ? 'Configured' : 'Not Configured',
        key: storedKeys.googleMaps
      },
      gemini: {
        configured: storedKeys.gemini && storedKeys.gemini !== 'YOUR_GEMINI_API_KEY',
        status: storedKeys.gemini && storedKeys.gemini !== 'YOUR_GEMINI_API_KEY' ? 'Configured' : 'Not Configured',
        key: storedKeys.gemini
      },
      openWeather: {
        configured: storedKeys.openWeather && storedKeys.openWeather !== 'YOUR_OPENWEATHER_API_KEY',
        status: storedKeys.openWeather && storedKeys.openWeather !== 'YOUR_OPENWEATHER_API_KEY' ? 'Configured' : 'Not Configured',
        key: storedKeys.openWeather
      }
    };
    setApiConfig(config);
  };

  useEffect(() => {
    refreshConfig();
  }, []);

  // Copy to clipboard helper
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`${label} copied to clipboard`);
    }).catch(() => {
      toast.error('Failed to copy to clipboard');
    });
  };

  if (!apiConfig) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-6 h-6 animate-spin mr-2" />
            <span>Loading API configuration...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const allConfigured = apiConfig.googleMaps.configured && apiConfig.gemini.configured && apiConfig.openWeather.configured;

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>API Configuration Guide</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button onClick={refreshConfig} size="sm" variant="outline">
              <RefreshCw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
            {onClose && (
              <Button onClick={onClose} size="sm" variant="outline">
                Close
              </Button>
            )}
          </div>
        </div>
        
        {/* Status Overview */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="flex items-center space-x-2">
            {apiConfig.googleMaps.configured ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <div>
              <p className="font-medium">Google Maps</p>
              <p className="text-sm text-muted-foreground">{apiConfig.googleMaps.status}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {apiConfig.gemini.configured ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <div>
              <p className="font-medium">Gemini AI</p>
              <p className="text-sm text-muted-foreground">{apiConfig.gemini.status}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {apiConfig.openWeather.configured ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <div>
              <p className="font-medium">Weather API</p>
              <p className="text-sm text-muted-foreground">{apiConfig.openWeather.status}</p>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {allConfigured && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <AlertDescription className="text-green-800">
              🎉 All APIs are properly configured! Your Context-Aware Campus Helper is ready to use all features.
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="maps">
              <MapPin className="w-4 h-4 mr-1" />
              Maps
            </TabsTrigger>
            <TabsTrigger value="gemini">
              <Brain className="w-4 h-4 mr-1" />
              Gemini
            </TabsTrigger>
            <TabsTrigger value="weather">
              <Cloud className="w-4 h-4 mr-1" />
              Weather
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Context-Aware Campus Helper APIs</h3>
                <p className="text-muted-foreground mb-4">
                  This application uses three main APIs to provide intelligent campus assistance:
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <MapPin className="w-6 h-6 text-blue-500" />
                    <div>
                      <h4 className="font-medium">Google Maps</h4>
                      <Badge variant={apiConfig.googleMaps.configured ? "default" : "destructive"}>
                        {apiConfig.googleMaps.configured ? "Configured" : "Not Configured"}
                      </Badge>
                    </div>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Interactive campus maps</li>
                    <li>• Real-time navigation</li>
                    <li>• Location search</li>
                    <li>• Turn-by-turn directions</li>
                  </ul>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <Brain className="w-6 h-6 text-purple-500" />
                    <div>
                      <h4 className="font-medium">Gemini AI</h4>
                      <Badge variant={apiConfig.gemini.configured ? "default" : "destructive"}>
                        {apiConfig.gemini.configured ? "Configured" : "Not Configured"}
                      </Badge>
                    </div>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Personalized recommendations</li>
                    <li>• Smart study suggestions</li>
                    <li>• Context-aware notifications</li>
                    <li>• Academic planning help</li>
                  </ul>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <Cloud className="w-6 h-6 text-cyan-500" />
                    <div>
                      <h4 className="font-medium">OpenWeather</h4>
                      <Badge variant={apiConfig.openWeather.configured ? "default" : "destructive"}>
                        {apiConfig.openWeather.configured ? "Configured" : "Not Configured"}
                      </Badge>
                    </div>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Real-time weather data</li>
                    <li>• Location-based forecast</li>
                    <li>• Temperature & humidity</li>
                    <li>• Weather conditions</li>
                  </ul>
                </Card>
              </div>

              {!allConfigured && (
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>
                    Some APIs are not configured. The app will work with limited functionality using mock data. 
                    Configure the APIs above to unlock all features.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </TabsContent>

          <TabsContent value="maps" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <MapPin className="w-6 h-6 text-blue-500" />
                <div>
                  <h3 className="text-lg font-semibold">Google Maps Platform API</h3>
                  <p className="text-muted-foreground">Required for interactive campus navigation</p>
                </div>
              </div>

              {/* Current Status */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">Current Status</h4>
                  <Badge variant={apiConfig.googleMaps.configured ? "default" : "destructive"}>
                    {apiConfig.googleMaps.status}
                  </Badge>
                </div>
                
                {apiConfig.googleMaps.key && (
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 bg-muted p-2 rounded text-sm">
                      {showKeys.maps 
                        ? apiConfig.googleMaps.key 
                        : '*'.repeat(apiConfig.googleMaps.key.length - 8) + apiConfig.googleMaps.key.slice(-8)
                      }
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowKeys(prev => ({ ...prev, maps: !prev.maps }))}
                    >
                      {showKeys.maps ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(apiConfig.googleMaps.key, 'API Key')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </Card>

              {/* Configure API Key */}
              <Card className="p-4 bg-blue-50 border-blue-200">
                <h4 className="font-medium mb-3">Configure API Key</h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="maps-api-key">Google Maps API Key</Label>
                    <Input
                      id="maps-api-key"
                      type="text"
                      placeholder="Enter your Google Maps API key"
                      value={apiKeys.maps}
                      onChange={(e) => setApiKeys(prev => ({ ...prev, maps: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    onClick={() => {
                      if (apiKeys.maps.trim()) {
                        updateGoogleMapsAPI(apiKeys.maps.trim());
                        toast.success('Google Maps API key saved! Reloading...');
                      } else {
                        toast.error('Please enter a valid API key');
                      }
                    }}
                    className="w-full"
                  >
                    Save & Apply
                  </Button>
                </div>
              </Card>

              {/* Setup Steps */}
              <div className="space-y-4">
                <h4 className="font-medium">Setup Instructions</h4>
                {API_SETUP_INSTRUCTIONS.googleMaps.steps.map((step, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{step}</p>
                      </div>
                    </div>
                  </Card>
                ))}
                
                <Button asChild>
                  <a href={API_SETUP_INSTRUCTIONS.googleMaps.documentation} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Documentation
                  </a>
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="gemini" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Brain className="w-6 h-6 text-purple-500" />
                <div>
                  <h3 className="text-lg font-semibold">Google Gemini AI API</h3>
                  <p className="text-muted-foreground">Powers intelligent recommendations and assistance</p>
                </div>
              </div>

              {/* Current Status */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">Current Status</h4>
                  <Badge variant={apiConfig.gemini.configured ? "default" : "destructive"}>
                    {apiConfig.gemini.status}
                  </Badge>
                </div>
                
                {apiConfig.gemini.key && (
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 bg-muted p-2 rounded text-sm">
                      {showKeys.gemini 
                        ? apiConfig.gemini.key 
                        : '*'.repeat(apiConfig.gemini.key.length - 8) + apiConfig.gemini.key.slice(-8)
                      }
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowKeys(prev => ({ ...prev, gemini: !prev.gemini }))}
                    >
                      {showKeys.gemini ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(apiConfig.gemini.key, 'API Key')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </Card>

              {/* Setup Steps */}
              <div className="space-y-4">
                <h4 className="font-medium">Setup Instructions</h4>
                {API_SETUP_INSTRUCTIONS.gemini.steps.map((step, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{step}</p>
                      </div>
                    </div>
                  </Card>
                ))}
                
                <Button asChild>
                  <a href={API_SETUP_INSTRUCTIONS.gemini.documentation} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Documentation
                  </a>
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="weather" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Cloud className="w-6 h-6 text-cyan-500" />
                <div>
                  <h3 className="text-lg font-semibold">OpenWeatherMap API</h3>
                  <p className="text-muted-foreground">Provides real-time weather data based on your location</p>
                </div>
              </div>

              {/* Current Status */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">Current Status</h4>
                  <Badge variant={apiConfig.openWeather.configured ? "default" : "destructive"}>
                    {apiConfig.openWeather.status}
                  </Badge>
                </div>
                
                {apiConfig.openWeather.key && (
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 bg-muted p-2 rounded text-sm">
                      {showKeys.weather 
                        ? apiConfig.openWeather.key 
                        : '*'.repeat(apiConfig.openWeather.key.length - 8) + apiConfig.openWeather.key.slice(-8)
                      }
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowKeys(prev => ({ ...prev, weather: !prev.weather }))}
                    >
                      {showKeys.weather ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(apiConfig.openWeather.key, 'API Key')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </Card>

              {/* Setup Steps */}
              <div className="space-y-4">
                <h4 className="font-medium">Setup Instructions</h4>
                {API_SETUP_INSTRUCTIONS.openWeather.steps.map((step, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-cyan-100 text-cyan-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{step}</p>
                      </div>
                    </div>
                  </Card>
                ))}
                
                <Button asChild>
                  <a href={API_SETUP_INSTRUCTIONS.openWeather.documentation} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Documentation
                  </a>
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}