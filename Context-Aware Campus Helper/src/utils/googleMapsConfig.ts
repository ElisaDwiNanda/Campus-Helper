// Google Maps API Configuration
export const GOOGLE_MAPS_CONFIG = {
  // Replace with your actual Google Maps API key or set via localStorage
  // Get your API key from: https://console.developers.google.com/
  get API_KEY() {
    if (typeof window !== 'undefined') {
      const storedKey = localStorage.getItem('google_maps_api_key');
      if (storedKey) return storedKey;
    }
    return 'YOUR_GOOGLE_MAPS_API_KEY';
  },
  
  // Required libraries for campus navigation (marker library for AdvancedMarkerElement)
  LIBRARIES: ['geometry', 'places', 'marker'],
  
  // Default campus center coordinates (Jakarta area example)
  DEFAULT_CENTER: {
    lat: -6.2088,
    lng: 106.8456
  },
  
  // Map configuration
  MAP_OPTIONS: {
    zoom: 17,
    mapTypeId: 'roadmap' as google.maps.MapTypeId,
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    fullscreenControl: true,
    mapTypeControl: false,
    // Enable advanced markers
    mapId: 'DEMO_MAP_ID', // This enables advanced markers
  }
};

// Helper function to check if Google Maps API is loaded
export const isGoogleMapsLoaded = (): boolean => {
  return typeof window !== 'undefined' && window.google && window.google.maps;
};

// Helper function to load Google Maps API
export const loadGoogleMapsAPI = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (isGoogleMapsLoaded()) {
      resolve();
      return;
    }

    // Check if API key is valid (not placeholder)
    if (GOOGLE_MAPS_CONFIG.API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
      reject(new Error('Google Maps API key not configured'));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_CONFIG.API_KEY}&libraries=${GOOGLE_MAPS_CONFIG.LIBRARIES.join(',')}&loading=async`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      // Wait for libraries to be available
      if (window.google && window.google.maps) {
        resolve();
      } else {
        reject(new Error('Google Maps API loaded but libraries not available'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google Maps API'));
    
    document.head.appendChild(script);
  });
};