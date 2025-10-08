import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  MapPin, 
  Search, 
  Navigation, 
  ExternalLink, 
  Building2, 
  Coffee, 
  Car,
  BookOpen,
  Home,
  GraduationCap,
  Utensils,
  Trophy,
  Locate
} from 'lucide-react';

interface CampusLocation {
  id: string;
  name: string;
  category: 'fakultas' | 'fasilitas' | 'umum';
  coordinates: {
    lat: number;
    lng: number;
  };
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface CampusNavigatorSimpleProps {
  onPageChange?: (page: string) => void;
}

export function CampusNavigatorSimple({ onPageChange }: CampusNavigatorSimpleProps = {}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<CampusLocation | null>(null);

  // Data lokasi kampus yang sama tapi dipangkas untuk tampilan simple
  const quickAccessLocations: CampusLocation[] = [
    {
      id: '1',
      name: 'Fakultas Teknik',
      category: 'fakultas',
      coordinates: { lat: -2.9760, lng: 104.7726 },
      description: 'Fakultas Teknik Universitas Sriwijaya',
      icon: Building2
    },
    {
      id: '2',
      name: 'Fakultas MIPA',
      category: 'fakultas',
      coordinates: { lat: -2.9765, lng: 104.7730 },
      description: 'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      icon: GraduationCap
    },
    {
      id: '3',
      name: 'Perpustakaan',
      category: 'fasilitas',
      coordinates: { lat: -2.9758, lng: 104.7724 },
      description: 'Perpustakaan Pusat',
      icon: BookOpen
    },
    {
      id: '4',
      name: 'Student Center',
      category: 'fasilitas',
      coordinates: { lat: -2.9762, lng: 104.7728 },
      description: 'Pusat kegiatan mahasiswa',
      icon: Coffee
    },
    {
      id: '5',
      name: 'Kantin Utama',
      category: 'umum',
      coordinates: { lat: -2.9763, lng: 104.7722 },
      description: 'Food court utama',
      icon: Utensils
    },
    {
      id: '6',
      name: 'Area Parkir',
      category: 'umum',
      coordinates: { lat: -2.9745, lng: 104.7715 },
      description: 'Parkir utama',
      icon: Car
    }
  ];

  // Filter lokasi berdasarkan pencarian
  const filteredLocations = quickAccessLocations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Generate Google Maps embed URL
  const getMapEmbedUrl = () => {
    const lat = selectedLocation?.coordinates.lat || -2.9760;
    const lng = selectedLocation?.coordinates.lng || 104.7726; 
    const zoom = 16;
    
    return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1000!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zM8KwNTgnNDEuNiJTIDEwNMKwNDYnMjEuNCJF!5e0!3m2!1sen!2sid!4v1609459200000!5m2!1sen!2sid&z=${zoom}`;
  };

  // Handle location selection
  const handleLocationSelect = (location: CampusLocation) => {
    setSelectedLocation(location);

    // Show toast notification
    import('sonner@2.0.3').then(({ toast }) => {
      toast.success(`📍 ${location.name}`, {
        description: `Lokasi: ${location.description}`,
        duration: 3000
      });
    });
  };

  // Get directions
  const getDirections = (location: CampusLocation) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${location.coordinates.lat},${location.coordinates.lng}`;
    window.open(url, '_blank');
  };

  return (
    <Card className="animate-fade-in-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          📍 Campus Navigator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Cari lokasi kampus..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Interactive Map */}
        <div className="relative">
          <iframe
            src={getMapEmbedUrl()}
            className="w-full h-64 border-0 rounded-lg"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Campus Map"
          />
          
          {/* Map Overlay Info */}
          {selectedLocation && (
            <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <selectedLocation.icon className="w-4 h-4 text-primary" />
                  <div>
                    <h5 className="font-medium text-sm">{selectedLocation.name}</h5>
                    <p className="text-xs text-muted-foreground">{selectedLocation.description}</p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => getDirections(selectedLocation)}
                  className="h-7 px-2 text-xs"
                >
                  <Navigation className="w-3 h-3 mr-1" />
                  Arah
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Access Buttons */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Locate className="w-4 h-4 text-primary" />
            <h4 className="font-medium text-sm">Akses Cepat</h4>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {(searchTerm ? filteredLocations : quickAccessLocations).map((location) => (
              <Button
                key={location.id}
                variant="outline"
                className="h-auto p-2 flex flex-col items-center gap-1 hover:bg-primary/5 hover:border-primary/50"
                onClick={() => handleLocationSelect(location)}
              >
                <location.icon className="w-4 h-4 text-primary" />
                <span className="text-xs text-center leading-tight">
                  {location.name.split(' ')[0]} {/* Show only first word */}
                </span>
              </Button>
            ))}
          </div>
        </div>

        {/* View Full Map Link */}
        <div className="text-center">
          <Button 
            variant="ghost" 
            className="text-sm text-primary hover:text-primary/80"
            onClick={() => {
              if (onPageChange) {
                onPageChange('campus');
              }
            }}
          >
            <ExternalLink className="w-4 h-4 mr-1" />
            Lihat Peta Lengkap
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}